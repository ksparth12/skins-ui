/**
 * The Skins UI MCP server: read-only tools that let a coding agent find a skin, learn its component's
 * props, install it, swap it for another look, and set the colour. Everything comes from the same
 * registry the site is built from, so the answers always match the deployed install files.
 */
import { createHue, presets } from "@skins/hue";
import { fontPackage } from "@skins/tokens/fonts";
import { McpServer, ResourceNotFoundError, ResourceTemplate, type CallToolResult } from "@modelcontextprotocol/server";
import { z } from "zod";
import { demos, pairedButton } from "~/demos/index";
import { colourCss } from "~/lib/colour-css";
import { skinPath, type Entry, type Skin } from "~/lib/registry";
import { SITE_URL } from "~/lib/site";
import { startOf, usage } from "~/lib/usage";
import { componentsWithStyle, findComponent, findSkin, findStyle, searchSkins } from "./catalog";
import { COLOUR_FORMATS, readColour } from "./colour";

const REGISTRY_URL = `${SITE_URL}/r`;
const SKINS_DIR = "@/components/skins";

export const INSTRUCTIONS = `Skins UI is a set of React components, each drawn in many skins (glass, brutal, clay, pixel and more). Every skin of a component takes the same props, so changing a look is a one-line import change.

Requirements: React 19 and Tailwind CSS v4. Skins install with the shadcn CLI into components/skins, named as \`@skins/<skin>\`, such as \`npx shadcn@latest add @skins/button-glass\`. A project without components.json runs \`npx shadcn@latest init\` first. The first skin also writes the design tokens into the main CSS file.

How to use these tools:
- search_skins finds skins by style, component or words; list_components shows everything at once.
- get_component gives the shared props, valid for every skin of that component.
- get_skin gives the install command, import, usage and notes for one skin; ask for its source only when you need to read or edit it.
- swap_skin changes a skin the project already uses for another look of the same component.
- get_style gathers one look across every component, such as every brutal skin, with one command to install them all.
- create_theme turns any colour into the CSS that recolours every skin, with its contrast checks.

Dark mode: skins switch when a parent has the \`dark\` class. Skins drawn for one mode only say so in their notes.`;

const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } as const;

const SkinSummary = z.object({
  name: z.string().describe("The skin's name, used to install and import it"),
  component: z.string(),
  style: z.string().describe("The look, such as glass or brutal"),
  title: z.string(),
  description: z.string(),
  tags: z.array(z.string()),
  modes: z.array(z.enum(["light", "dark"])),
  packages: z.array(z.string()).describe("npm packages it installs, apart from React"),
  page: z.string().describe("Live preview with controls for every prop"),
});
type SkinSummary = z.infer<typeof SkinSummary>;

const Prop = z.object({
  name: z.string(),
  type: z.enum(["enum", "boolean", "node", "string", "data", "function", "number"]),
  options: z.array(z.string()).optional(),
  // Written as code, so one string type carries "md", false and 5000 alike: every client reads a single-type schema.
  default: z.string().optional().describe('The default as written in code, such as "md", false or 5000'),
  description: z.string().optional(),
  min: z.number().optional(),
  max: z.number().optional(),
  step: z.number().optional(),
});

const packagesOf = (skin: Skin) => [...skin.dependencies, ...(skin.fonts ?? []).map(fontPackage)];

const summary = (skin: Skin): SkinSummary => ({
  name: skin.name,
  component: skin.component,
  style: skin.slug,
  title: skin.title,
  description: skin.description,
  tags: skin.tags,
  modes: skin.modes,
  packages: packagesOf(skin),
  page: `${SITE_URL}${skinPath(skin.component, skin.slug)}`,
});

const installCommand = (names: string[]) => `npx shadcn@latest add ${names.map((n) => `@skins/${n}`).join(" ")}`;

/** The import line for a skin: its main export, and its other parts when the component has them. */
function importLine(entry: Entry, skin: Skin) {
  const names = entry.spec.parts?.length ? entry.spec.parts.map((p) => p.name) : [entry.spec.export];
  return `import { ${names.join(", ")} } from "${SKINS_DIR}/${skin.name}";`;
}

/** Usage code for a skin: the playground's own example, with its import. */
function usageOf(entry: Entry, skin: Skin): { code: string; alsoUses?: string } {
  const demo = demos[entry.spec.name];
  if (demo) {
    const button = pairedButton(entry.spec, skin)?.name ?? "button-flat";
    return { code: demo.usage({ values: startOf(entry.spec), skin: skin.name, slug: skin.slug, button }), alsoUses: button };
  }
  const element = usage(entry.spec, startOf(entry.spec), entry.spec.children?.default ?? "", "none");
  return { code: `${importLine(entry, skin)}\n\n${element}\n` };
}

/** What someone installing this skin should know beyond the command. */
function notesOf(skin: Skin): string[] {
  const notes: string[] = [];
  if (skin.modes.length === 1) {
    notes.push(
      skin.modes[0] === "dark"
        ? "Drawn for dark mode only: put it inside an element with the dark class."
        : "Drawn for light mode only: on a dark page, put it inside an element with the light class.",
    );
  }
  for (const font of skin.fonts ?? []) {
    notes.push(`Draws with ${font} from ${fontPackage(font)}. The CLI installs it and imports it in your CSS; by hand, install it and add @import "${fontPackage(font)}"; after Tailwind.`);
  }
  return notes;
}

function result<T extends Record<string, unknown>>(data: T): CallToolResult & { structuredContent: T } {
  return { content: [{ type: "text", text: JSON.stringify(data) }], structuredContent: data };
}

const failure = (text: string): CallToolResult => ({ content: [{ type: "text", text }], isError: true });

const componentList = (entries: Entry[]) => entries.map((e) => e.spec.name).join(", ");

/** One server for one request. It only reads, so building one per request costs little and shares nothing. */
export function createSkinsServer(entries: Entry[], readSource: (skin: Skin) => Promise<string>): McpServer {
  const server = new McpServer({ name: "skins-ui", title: "Skins UI", version: "1.0.0", websiteUrl: SITE_URL }, { instructions: INSTRUCTIONS });

  server.registerTool(
    "list_components",
    {
      title: "List components",
      description: "Every Skins UI component with its skins. Start here to see what exists.",
      outputSchema: z.object({
        components: z.array(
          z.object({
            name: z.string(),
            title: z.string(),
            description: z.string(),
            aliases: z.array(z.string()),
            skins: z.array(z.object({ name: z.string(), style: z.string(), title: z.string(), modes: z.array(z.enum(["light", "dark"])) })),
          }),
        ),
      }),
      annotations: READ_ONLY,
    },
    () =>
      result({
        components: entries.map((e) => ({
          name: e.spec.name,
          title: e.spec.title,
          description: e.spec.description,
          aliases: e.spec.aliases ?? [],
          skins: e.skins.map((s) => ({ name: s.name, style: s.slug, title: s.title, modes: s.modes })),
        })),
      }),
  );

  server.registerTool(
    "search_skins",
    {
      title: "Search skins",
      description: 'Find skins by words, style, component or mode. "retro button", "glass", "dark background" all work. Leave query empty to list with filters only.',
      inputSchema: z.object({
        query: z.string().max(200).optional().describe("Words to match, such as 'brutalist card' or 'metal'"),
        component: z.string().max(60).optional().describe("Only this component, by name or alias, such as 'modal' or 'dialog'"),
        style: z.string().max(60).optional().describe("Only this look, such as 'glass' or 'pixel'"),
        mode: z.enum(["light", "dark"]).optional().describe("Only skins drawn for this mode"),
        limit: z.number().int().min(1).max(50).default(20),
        offset: z.number().int().min(0).default(0),
      }),
      outputSchema: z.object({
        total: z.number(),
        skins: z.array(SkinSummary),
        nextOffset: z.number().optional().describe("The offset of the next page. Left out on the last page."),
      }),
      annotations: READ_ONLY,
    },
    ({ query, component, style, mode, limit, offset }) => {
      const entry = component ? findComponent(entries, component) : undefined;
      if (component && !entry) return failure(`No component is called "${component}". The components are ${componentList(entries)}.`);
      const found = searchSkins(entries, { query, component: entry, style, mode });
      if (found.length === 0 && style && !query) {
        const elsewhere = componentsWithStyle(entries, style);
        return failure(elsewhere.length ? `No ${entry ? entry.spec.title.toLowerCase() : "skin"} comes in "${style}". That style exists for ${elsewhere.join(", ")}.` : `No skin comes in "${style}".`);
      }
      const page = found.slice(offset, offset + limit).map((f) => summary(f.skin));
      return result({ total: found.length, skins: page, ...(offset + limit < found.length ? { nextOffset: offset + limit } : {}) });
    },
  );

  server.registerTool(
    "get_component",
    {
      title: "Get component",
      description: "The shared props of a component, the same for every one of its skins, with a usage example and its skins.",
      inputSchema: z.object({ component: z.string().max(60).describe("Name or alias, such as 'switch' or 'toggle'") }),
      outputSchema: z.object({
        name: z.string(),
        title: z.string(),
        description: z.string(),
        aliases: z.array(z.string()),
        export: z.string().describe("The name every skin exports"),
        parts: z.array(z.object({ name: z.string(), element: z.string(), description: z.string() })).describe("For components built from parts: each part, in the order you use them"),
        children: z.string().optional().describe("What goes between the tags. Left out when nothing does."),
        props: z.array(Prop),
        states: z.array(z.string()),
        skins: z.array(SkinSummary),
        usage: z.string().describe("Example code with the first skin; any other skin of this component takes the same code"),
      }),
      annotations: READ_ONLY,
    },
    ({ component }) => {
      const entry = findComponent(entries, component);
      if (!entry) return failure(`No component is called "${component}". The components are ${componentList(entries)}.`);
      const { spec } = entry;
      const first = entry.skins[0]!;
      const control = spec.children?.control ?? "none";
      return result({
        name: spec.name,
        title: spec.title,
        description: spec.description,
        aliases: spec.aliases ?? [],
        export: spec.export,
        parts: spec.parts ?? [],
        ...(control === "none" ? {} : { children: control === "trigger" ? "The element that opens it" : (spec.children?.label ?? "Text") }),
        props: spec.props.map(({ hidden: _, demo: __, default: value, ...p }) => (value === undefined ? p : { ...p, default: JSON.stringify(value) })),
        states: spec.states,
        skins: entry.skins.map(summary),
        usage: usageOf(entry, first).code,
      });
    },
  );

  server.registerTool(
    "get_skin",
    {
      title: "Get skin",
      description: "Everything to install and use one skin: the install command, import, usage and notes. Set includeSource to also get its code.",
      inputSchema: z.object({
        name: z.string().max(120).describe("Such as 'button-glass', 'glass button' or '@/components/skins/button-glass'"),
        includeSource: z.boolean().default(false).describe("Add the skin's full source, about 2 to 10 KB"),
      }),
      outputSchema: SkinSummary.extend({
        install: z.string().describe("Run in the project root"),
        installFile: z.string().describe("The shadcn registry item"),
        import: z.string(),
        usage: z.string(),
        notes: z.array(z.string()),
        source: z.string().optional(),
      }),
      annotations: READ_ONLY,
    },
    async ({ name, includeSource }) => {
      const found = findSkin(entries, name);
      if ("error" in found) return failure(`${found.error} Closest: ${found.suggestions.join(", ")}.`);
      const { skin, entry } = found;
      const { code, alsoUses } = usageOf(entry, skin);
      const notes = [...(found.note ? [found.note] : []), ...notesOf(skin)];
      if (alsoUses) notes.push(`The example also uses ${alsoUses}. Install it the same way, or use your own button.`);
      return result({
        ...summary(skin),
        install: installCommand([skin.name]),
        installFile: `${REGISTRY_URL}/${skin.name}.json`,
        import: importLine(entry, skin),
        usage: code,
        notes,
        ...(includeSource ? { source: await readSource(skin) } : {}),
      });
    },
  );

  server.registerTool(
    "swap_skin",
    {
      title: "Swap skin",
      description: "Change a skin for another look of the same component. Props stay the same, so only the import changes.",
      inputSchema: z.object({
        from: z.string().max(200).describe("The skin in use: its name, import path or file path"),
        to: z.string().max(120).describe("The new look, such as 'brutal', or a full skin name"),
      }),
      outputSchema: z.object({
        from: SkinSummary,
        to: SkinSummary,
        install: z.string(),
        importBefore: z.string(),
        importAfter: z.string(),
        packagesAdded: z.array(z.string()),
        notes: z.array(z.string()),
      }),
      annotations: READ_ONLY,
    },
    ({ from, to }) => {
      const current = findSkin(entries, from);
      if ("error" in current) return failure(`${current.error} Closest: ${current.suggestions.join(", ")}.`);
      const { entry } = current;
      const named = findSkin(entries, to);
      const byStyle = findStyle(entry, to);
      const next = byStyle ?? ("skin" in named && named.entry === entry ? named.skin : undefined);
      // A near miss is read, never quietly: the note says which skin the answer is for.
      const guessed = !byStyle && "skin" in named ? named.note : undefined;
      if (!next) {
        // "modal-neumorph" while swapping a modal: findSkin already explains what the modal has instead.
        if ("error" in named && named.entry === entry) return failure(named.error);
        if ("skin" in named && !named.note) return failure(`${named.skin.name} is a ${named.entry.spec.title.toLowerCase()}, not a ${entry.spec.title.toLowerCase()}. Props are shared within one component only.`);
        const elsewhere = componentsWithStyle(entries, to);
        return failure(
          `${entry.spec.title} has no "${to}" skin. Its styles are ${entry.skins.map((s) => s.slug).join(", ")}.` + (elsewhere.length ? ` "${to}" exists for ${elsewhere.join(", ")}.` : ""),
        );
      }
      if (next === current.skin) return failure(`${from} is already ${next.name}.`);
      const before = packagesOf(current.skin);
      const notes = [...(guessed ? [guessed] : []), ...notesOf(next), "Every prop, ref and className carries over. Remove the old file from components/skins once nothing imports it."];
      const lost = current.skin.modes.filter((m) => !next.modes.includes(m));
      if (lost.length) notes.unshift(`${next.name} is not drawn for ${lost.join(" or ")} mode, which ${current.skin.name} supports.`);
      return result({
        from: summary(current.skin),
        to: summary(next),
        install: installCommand([next.name]),
        importBefore: importLine(entry, current.skin),
        importAfter: importLine(entry, next),
        packagesAdded: packagesOf(next).filter((p) => !before.includes(p)),
        notes,
      });
    },
  );

  server.registerTool(
    "get_style",
    {
      title: "Get style",
      description: "One look across every component, such as every brutal skin, with the components that lack it and one command to install them all.",
      inputSchema: z.object({ style: z.string().max(60).describe("The look, such as 'brutal', 'glass' or 'pixel'") }),
      outputSchema: z.object({
        style: z.string(),
        title: z.string(),
        skins: z.array(SkinSummary),
        missing: z.array(z.string()).describe("Components with no skin in this style"),
        install: z.string().describe("Installs every skin of the style at once"),
        packages: z.array(z.string()).describe("Every npm package the skins install, apart from React"),
        notes: z.array(z.string()),
      }),
      annotations: READ_ONLY,
    },
    ({ style }) => {
      const found = entries.map((entry) => ({ entry, skin: findStyle(entry, style) }));
      const skins = found.flatMap(({ skin }) => (skin ? [skin] : []));
      if (skins.length === 0) return failure(`No skin comes in "${style}". The styles are ${[...new Set(entries.flatMap((e) => e.skins.map((s) => s.slug)))].sort().join(", ")}.`);
      const notes = skins.flatMap((s) => (s.modes.length === 1 ? [`${s.name} is drawn for ${s.modes[0]} mode only.`] : []));
      return result({
        style: skins[0]!.slug,
        title: skins[0]!.title,
        skins: skins.map(summary),
        missing: found.filter((f) => !f.skin).map((f) => f.entry.spec.name),
        install: installCommand(skins.map((s) => s.name)),
        packages: [...new Set(skins.flatMap(packagesOf))],
        notes,
      });
    },
  );

  const skinNames = entries.flatMap((e) => e.skins.map((s) => s.name));
  server.registerResource(
    "skin-source",
    new ResourceTemplate("skins://skin/{name}", {
      list: () => ({
        resources: entries.flatMap((e) =>
          e.skins.map((s) => ({ uri: `skins://skin/${s.name}`, name: s.name, title: `${s.title} ${e.spec.title.toLowerCase()}`, description: s.description, mimeType: "text/x-typescript" })),
        ),
      }),
      complete: { name: (value) => skinNames.filter((n) => n.startsWith(value)) },
    }),
    { title: "Skin source", description: "The source of one skin, the file the CLI installs", mimeType: "text/x-typescript" },
    async (uri, { name }) => {
      const skin = entries.flatMap((e) => e.skins).find((s) => s.name === name);
      if (!skin) throw new ResourceNotFoundError(uri.href, `No skin is called "${String(name)}".`);
      return { contents: [{ uri: uri.href, mimeType: "text/x-typescript", text: await readSource(skin) }] };
    },
  );

  server.registerPrompt(
    "restyle",
    {
      title: "Restyle in one look",
      description: "Move every Skins UI component in this project to one style, such as brutal or glass.",
      argsSchema: z.object({ style: z.string().max(60).describe("The look, such as 'brutal', 'glass' or 'pixel'") }),
    },
    ({ style }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Restyle this project's Skins UI components in the "${style}" style. Find every import from components/skins, call get_style with "${style}", and for each skin in use call swap_skin to get its new import. Install the new skins with one command, change only the imports, and tell me which components have no "${style}" skin.`,
          },
        },
      ],
    }),
  );

  server.registerTool(
    "create_theme",
    {
      title: "Create theme",
      description: "Turn one colour into the CSS that recolours every skin in light and dark, with text contrast checked. Paste it after the tokens.",
      inputSchema: z.object({
        colour: z.string().max(100).describe(`A preset (${presets.map((p) => p.id).join(", ")}), hex, rgb(), hsl(), oklch() or a CSS colour name`),
      }),
      outputSchema: z.object({
        colour: z.string().describe("The colour Hue built from"),
        readAs: z.enum(["preset", "hex", "rgb", "hsl", "oklch", "name"]),
        preset: z.string().optional().describe("The preset the colour named. Left out for any other colour."),
        css: z.string(),
        checks: z.array(z.object({ mode: z.enum(["light", "dark"]), pair: z.string(), ratio: z.number(), need: z.number(), pass: z.boolean() })),
        notes: z.array(z.string()),
      }),
      annotations: READ_ONLY,
    },
    ({ colour }) => {
      const read = readColour(colour);
      if ("error" in read) return failure(`${read.error} ${COLOUR_FORMATS}`);
      const hue = createHue(read.colour);
      const notes = [...read.notes];
      if (hue.ramp.mono && read.preset?.id !== "mono") notes.push("This colour has almost no hue, so the accent comes out grey. The mono preset is tuned for that look.");
      notes.push("Paste the CSS after the tokens: below skins.css, or below the tokens the CLI wrote. Only colour tokens change; greys and status colours stay.");
      const round = (n: number) => Math.round(n * 100) / 100;
      return result({
        colour: read.colour,
        readAs: read.kind,
        ...(read.preset ? { preset: read.preset.id } : {}),
        css: colourCss(read.colour) + "\n",
        checks: [hue.light, hue.dark].flatMap((roles) => roles.checks.map((c) => ({ mode: roles.mode, pair: c.pair, ratio: round(c.ratio), need: c.need, pass: c.pass }))),
        notes,
      });
    },
  );

  return server;
}
