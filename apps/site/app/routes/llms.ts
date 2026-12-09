/** llms.txt: the site for language models, built from the same lists as the pages and the sitemap. */
import { docs } from "~/lib/docs";
import { componentPath } from "~/lib/pages";
import { registry, skinPath } from "~/lib/registry";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "~/lib/site";

export function loader() {
  const lines = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    "React 19 components for Tailwind CSS v4. Each skin is one file, installed with the shadcn CLI from its registry item and imported from `@/components/skins/<skin>`. " +
      `Coding agents can use the MCP server at ${SITE_URL}/mcp to find, install, swap and recolour skins.`,
    "",
    "## Docs",
    "",
    ...docs.map((d) => `- [${d.title}](${SITE_URL}${d.path}): ${d.description}`),
    "",
    "## Components",
    "",
    ...registry.map((e) => `- [${e.spec.title}](${SITE_URL}${componentPath(e.spec.name)}): ${e.spec.description} Skins: ${e.skins.map((s) => s.slug).join(", ")}.`),
    "",
    "## Skins",
    "",
    ...registry.flatMap((e) =>
      e.skins.map((s) => `- [${s.title} ${e.spec.title.toLowerCase()}](${SITE_URL}${skinPath(e.spec.name, s.slug)}): ${s.description} Install: ${SITE_URL}/r/${s.name}.json`),
    ),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
