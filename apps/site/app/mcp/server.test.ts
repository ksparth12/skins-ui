import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { registry } from "~/lib/registry";
import { mcp } from "../../workers/mcp";

const URL_ = new URL("https://skinsui.dev/mcp");
const send = (input: string | URL | Request, init?: RequestInit) => mcp(new Request(input, init)) ?? Promise.reject(new Error("not the MCP path"));

let client: Client;
beforeAll(async () => {
  client = new Client({ name: "test", version: "1.0.0" });
  await client.connect(new StreamableHTTPClientTransport(URL_, { fetch: send }));
});
afterAll(() => client.close());

type Data = Record<string, any>;
async function call(name: string, args: Record<string, unknown> = {}) {
  const res = await client.callTool({ name, arguments: args });
  const text = (res.content as Array<{ type: string; text: string }>)[0]?.text ?? "";
  return { error: res.isError === true, data: (res.structuredContent ?? {}) as Data, text };
}

describe("tools", () => {
  test("seven read-only tools, each with an output schema", async () => {
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual(["create_theme", "get_component", "get_skin", "get_style", "list_components", "search_skins", "swap_skin"]);
    for (const t of tools) {
      expect(t.annotations?.readOnlyHint).toBe(true);
      expect(t.outputSchema).toBeDefined();
    }
  });

  test("every schema uses one type per field, so any client can read it", async () => {
    const { tools } = await client.listTools();
    const loose: string[] = [];
    const walk = (node: unknown, path: string) => {
      if (!node || typeof node !== "object") return;
      const schema = node as Record<string, unknown>;
      if (Array.isArray(schema.type)) loose.push(`${path} has types ${schema.type.join(", ")}`);
      for (const [key, value] of Object.entries(schema)) {
        if (key === "properties" && value && typeof value === "object") {
          for (const [name, field] of Object.entries(value)) {
            if (field && typeof field === "object" && Object.keys(field).every((k) => k === "description")) loose.push(`${path}.${name} has no type`);
            walk(field, `${path}.${name}`);
          }
        } else walk(value, `${path}.${key}`);
      }
    };
    for (const t of tools) {
      walk(t.inputSchema, `${t.name} input`);
      walk(t.outputSchema, `${t.name} output`);
    }
    expect(loose).toEqual([]);
  });

  test("list_components covers the whole registry", async () => {
    const { data } = await call("list_components");
    expect(data.components).toHaveLength(registry.length);
    expect(data.components.flatMap((c: Data) => c.skins)).toHaveLength(registry.reduce((n, e) => n + e.skins.length, 0));
  });
});

describe("search_skins", () => {
  test("ranks the skin a phrase names first, by tag as well as style", async () => {
    expect((await call("search_skins", { query: "brutalist button" })).data.skins[0].name).toBe("button-brutal");
    expect((await call("search_skins", { query: "glass modal" })).data.skins[0].name).toBe("modal-glass");
  });

  test("filters by component alias, style and mode, and pages", async () => {
    const dialog = await call("search_skins", { component: "dialog" });
    expect(dialog.data.skins.every((s: Data) => s.component === "modal")).toBe(true);
    const dark = await call("search_skins", { mode: "dark", component: "background" });
    expect(dark.data.skins.every((s: Data) => s.modes.includes("dark"))).toBe(true);
    const page = await call("search_skins", { limit: 5 });
    expect(page.data.skins).toHaveLength(5);
    expect(page.data.nextOffset).toBe(5);
    const last = await call("search_skins", { limit: 50, offset: page.data.total - 1 });
    expect(last.data).not.toHaveProperty("nextOffset");
  });

  test("explains a missing component or style", async () => {
    expect((await call("search_skins", { component: "carousel" })).text).toMatch(/No component is called "carousel"/);
    const glass = await call("search_skins", { component: "counter", style: "glass" });
    expect(glass.error).toBe(true);
    expect(glass.text).toMatch(/exists for .*button/);
  });

  test("ranks a component's own name above another component's alias", async () => {
    // Input is also a "text field", but "text" names the text component.
    expect((await call("search_skins", { query: "text" })).data.skins[0].component).toBe("text");
    expect((await call("search_skins", { query: "loading placeholder" })).data.skins[0].component).toBe("skeleton");
    expect((await call("search_skins", { query: "glass tab" })).data.skins[0].name).toBe("tabs-glass");
  });

  test("returns an empty page, not an error, when words match nothing", async () => {
    const none = await call("search_skins", { query: "zebra stripes" });
    expect(none.error).toBe(false);
    expect(none.data.total).toBe(0);
  });
});

describe("get_component", () => {
  test("finds a component by alias and keeps props the playground hides", async () => {
    expect((await call("get_component", { component: "toggle" })).data.name).toBe("switch");
    expect((await call("get_component", { component: "hint" })).data.name).toBe("tooltip");
    expect((await call("get_component", { component: "tab" })).data.name).toBe("tabs");
    const button = await call("get_component", { component: "Buttons" });
    expect(button.data.props.map((p: Data) => p.name)).toEqual(expect.arrayContaining(["icon", "iconRight", "href"]));
    expect(button.data.usage).toMatch(/^import \{ Button \} from "@\/components\/skins\/button-/);
  });

  test("imports every part of a component built from parts", async () => {
    const toast = await call("get_component", { component: "notification" });
    expect(toast.data.parts.map((p: Data) => p.name)).toEqual(["ToastProvider", "useToast"]);
    expect(toast.data.usage).toContain("useToast()");
  });
});

describe("get_skin", () => {
  test.each(["button-glass", "glass button", "Button Glass", "@skins/button-glass", "@/components/skins/button-glass", "src/components/skins/button-glass.tsx"])(
    "reads %s",
    async (name) => {
      const { data } = await call("get_skin", { name });
      expect(data.name).toBe("button-glass");
      expect(data.install).toBe("npx shadcn@latest add @skins/button-glass");
      expect(data.installFile).toBe("https://skinsui.dev/r/button-glass.json");
      expect(data.import).toBe('import { Button } from "@/components/skins/button-glass";');
      expect(data.source).toBeUndefined();
    },
  );

  test("reads a near miss and says so", async () => {
    const { data } = await call("get_skin", { name: "button-glas" });
    expect(data.name).toBe("button-glass");
    expect(data.notes[0]).toMatch(/Read "button-glas" as button-glass/);
  });

  test("gives the source only when asked", async () => {
    const { data } = await call("get_skin", { name: "switch-glass", includeSource: true });
    expect(data.source).toMatch(/^"use client";/);
  });

  test("notes fonts, single modes and the button a demo pairs with", async () => {
    const pixel = await call("get_skin", { name: "pixel button" });
    expect(pixel.data.packages).toContain("@fontsource/geist-pixel");
    expect(pixel.data.notes.join(" ")).toMatch(/@fontsource\/geist-pixel/);
    const silk = await call("get_skin", { name: "background-silk" });
    expect(silk.data.notes.join(" ")).toMatch(/dark mode only/);
    const card = await call("get_skin", { name: "card-glass" });
    expect(card.data.notes.join(" ")).toMatch(/also uses button-/);
  });

  test("names the skins of a component when the style is wrong", async () => {
    const res = await call("get_skin", { name: "glass counter" });
    expect(res.error).toBe(true);
    expect(res.text).toMatch(/Counter has no "glass" skin\. Its skins are .*"glass" exists for .*button/);
    expect((await call("get_skin", { name: "counter-zzz" })).text).toMatch(/Counter has no skin called "counter-zzz"/);
  });

  test("never reads a real style on the wrong component as another look", async () => {
    for (const name of ["progress-clay", "loader-flat", "counter-flat", "frame-flat"]) {
      const res = await call("get_skin", { name });
      expect(res.error, name).toBe(true);
      expect(res.text, name).toMatch(/has no "(clay|flat)" skin/);
    }
  });
});

describe("swap_skin", () => {
  test("swaps by style and shows the one import that changes", async () => {
    const { data } = await call("swap_skin", { from: "@/components/skins/button-glass", to: "brutal" });
    expect(data.importBefore).toBe('import { Button } from "@/components/skins/button-glass";');
    expect(data.importAfter).toBe('import { Button } from "@/components/skins/button-brutal";');
    expect(data.install).toBe("npx shadcn@latest add @skins/button-brutal");
  });

  test("lists what the new skin adds or loses", async () => {
    expect((await call("swap_skin", { from: "button-glass", to: "pixel" })).data.packagesAdded).toEqual(["@fontsource/geist-pixel"]);
    const light = registry.flatMap((e) => e.skins).find((s) => s.modes.length === 2 && registry.find((e) => e.spec.name === s.component)!.skins.some((o) => o.modes.length === 1));
    if (light) {
      const single = registry.find((e) => e.spec.name === light.component)!.skins.find((o) => o.modes.length === 1)!;
      expect((await call("swap_skin", { from: light.name, to: single.slug })).data.notes[0]).toMatch(/is not drawn for/);
    }
  });

  test("refuses another component, a missing style and the same skin", async () => {
    expect((await call("swap_skin", { from: "button-glass", to: "card-brutal" })).text).toMatch(/is a card, not a button/);
    expect((await call("swap_skin", { from: "counter-flip", to: "glass" })).text).toMatch(/has no "glass" skin.*exists for/);
    expect((await call("swap_skin", { from: "button-glass", to: "glass" })).text).toMatch(/already button-glass/);
    expect((await call("swap_skin", { from: "loader-ring", to: "loader-flat" })).text).toMatch(/Loader has no "flat" skin.*exists for/);
  });

  test("says when it read a near miss", async () => {
    const { data } = await call("swap_skin", { from: "modal-flat", to: "modal-glas" });
    expect(data.to.name).toBe("modal-glass");
    expect(data.notes[0]).toMatch(/Read "modal-glas" as modal-glass/);
  });
});

describe("get_style", () => {
  test("gathers one look across components, with one install command", async () => {
    const { data } = await call("get_style", { style: "brutal" });
    const brutal = registry.flatMap((e) => e.skins).filter((s) => s.slug === "brutal");
    expect(data.skins.map((s: Data) => s.name).sort()).toEqual(brutal.map((s) => s.name).sort());
    expect(data.install).toBe(`npx shadcn@latest add ${data.skins.map((s: Data) => `@skins/${s.name}`).join(" ")}`);
    expect(data.missing).toEqual(registry.filter((e) => !e.skins.some((s) => s.slug === "brutal")).map((e) => e.spec.name));
  });

  test("reads a style by its tag and lists the packages it brings", async () => {
    expect((await call("get_style", { style: "brutalist" })).data.style).toBe("brutal");
    expect((await call("get_style", { style: "pixel" })).data.packages).toContain("@fontsource/geist-pixel");
  });

  test("names the styles there are when one does not exist", async () => {
    const res = await call("get_style", { style: "zebra" });
    expect(res.error).toBe(true);
    expect(res.text).toMatch(/No skin comes in "zebra"\. The styles are .*glass/);
  });
});

describe("resources and prompts", () => {
  test("lists every skin's source and reads one", async () => {
    const { resources } = await client.listResources();
    expect(resources).toHaveLength(registry.reduce((n, e) => n + e.skins.length, 0));
    const { contents } = await client.readResource({ uri: "skins://skin/switch-glass" });
    expect((contents[0] as { text: string }).text).toMatch(/^"use client";/);
    await expect(client.readResource({ uri: "skins://skin/switch-zzz" })).rejects.toThrow(/No skin is called/);
  });

  test("restyle asks for one look across the project", async () => {
    const { prompts } = await client.listPrompts();
    expect(prompts.map((p) => p.name)).toEqual(["restyle"]);
    const { messages } = await client.getPrompt({ name: "restyle", arguments: { style: "glass" } });
    expect((messages[0]!.content as { text: string }).text).toMatch(/get_style with "glass"/);
  });
});

describe("create_theme", () => {
  test.each([
    ["emerald", "preset"],
    ["#0f766e", "hex"],
    ["rgb(15 118 110 / 50%)", "rgb"],
    ["hsl(200, 80%, 40%)", "hsl"],
    ["oklch(62% 0.2 30deg)", "oklch"],
    ["tomato", "name"],
  ])("builds a passing theme from %s", async (colour, kind) => {
    const { data } = await call("create_theme", { colour });
    expect(data.readAs).toBe(kind);
    expect(data.css).toMatch(/--sk-accent: #[0-9a-f]{6};/);
    expect(data.checks.length).toBeGreaterThan(10);
    expect(data.checks.every((c: Data) => c.pass)).toBe(true);
  });

  test("explains its readings", async () => {
    expect((await call("create_theme", { colour: "rgba(15, 118, 110, 0.5)" })).data.notes[0]).toMatch(/alpha was dropped/);
    expect((await call("create_theme", { colour: "teal" })).data.notes[0]).toMatch(/Teal preset/);
    expect((await call("create_theme", { colour: "grey" })).data.notes.join(" ")).toMatch(/mono preset/);
    expect((await call("create_theme", { colour: "not a colour" })).text).toMatch(/Could not read.*preset/);
    expect((await call("create_theme", { colour: "hsl(1e400 100% 50%)" })).text).toMatch(/Could not read.*preset/);
    const wide = await call("create_theme", { colour: "oklch(0.6 1e300 250)" });
    expect(wide.data.notes.join(" ")).toMatch(/out of range/);
    expect(wide.data.checks.every((c: Data) => c.pass)).toBe(true);
  });
});

describe("http", () => {
  test("leaves every other path to the site", () => {
    expect(mcp(new Request("https://skinsui.dev/components"))).toBeUndefined();
    expect(mcp(new Request("https://skinsui.dev/mcp/extra"))).toBeUndefined();
    expect(mcp(new Request("https://skinsui.dev/mcp/", { method: "OPTIONS" }))).toBeDefined();
  });

  test("answers a browser preflight", async () => {
    const res = await send(URL_, { method: "OPTIONS" });
    expect(res.status).toBe(204);
    expect(res.headers.get("Access-Control-Allow-Origin")).toBe("*");
    expect(res.headers.get("Access-Control-Allow-Headers")).toMatch(/Mcp-Method, Mcp-Name/);
    const asked = await send(URL_, { method: "OPTIONS", headers: { "Access-Control-Request-Headers": "content-type,mcp-method,mcp-name,x-future" } });
    expect(asked.headers.get("Access-Control-Allow-Headers")).toBe("content-type,mcp-method,mcp-name,x-future");
  });

  test("refuses an oversized body and keeps answers out of caches", async () => {
    const big = await send(URL_, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" }, body: "x".repeat(70 * 1024) });
    expect(big.status).toBe(413);
    expect(big.headers.get("Cache-Control")).toBe("no-store");
  });
});
