import { AskAgent } from "~/components/ask-agent";
import { ClientIcon, type Client } from "~/components/client-icons";
import { CodeBlock } from "~/components/code-block";
import { A, C, DocPage, List, P, docMeta } from "~/components/docs";
import { Section } from "~/components/section";
import { SITE_URL } from "~/lib/site";

export const meta = () => docMeta("/docs/mcp");

const URL = `${SITE_URL}/mcp`;

const clients: Array<{ title: string; icon: Client; file: string; code: string }> = [
  { title: "Claude Code", icon: "claude", file: "terminal", code: `claude mcp add --transport http skins-ui ${URL}\n` },
  { title: "Cursor", icon: "cursor", file: ".cursor/mcp.json", code: JSON.stringify({ mcpServers: { "skins-ui": { url: URL } } }, null, 2) + "\n" },
  { title: "VS Code", icon: "vscode", file: ".vscode/mcp.json", code: JSON.stringify({ servers: { "skins-ui": { type: "http", url: URL } } }, null, 2) + "\n" },
  { title: "Codex", icon: "codex", file: "~/.codex/config.toml", code: `[mcp_servers.skins-ui]\nurl = "${URL}"\n` },
];

const registries = JSON.stringify({ registries: { "@skins": `${SITE_URL}/r/{name}.json` } }, null, 2) + "\n";

export default function Mcp() {
  return (
    <DocPage path="/docs/mcp">
      <Section id="connect" title="Connect">
        <P>
          The server lives at <C>{URL}</C>. It needs no key or sign in, and it only reads, so it never changes your files on its own. The
          quickest way to add it is to ask your agent:
        </P>
        <div>
          <AskAgent url={URL} />
        </div>
        <P>Or add it to your editor or agent yourself, once:</P>
        <div className="grid grid-cols-1 gap-4">
          {clients.map((c) => (
            <div key={c.title} className="grid grid-cols-1 gap-2">
              <h3 className="flex items-center gap-2 text-[15px] font-medium">
                <ClientIcon client={c.icon} className="shrink-0" />
                {c.title}
              </h3>
              <CodeBlock title={c.file} code={c.code} />
            </div>
          ))}
        </div>
        <P>Any other client that speaks MCP over HTTP takes the same address.</P>
      </Section>

      <Section id="what-it-can-do" title="What it can do">
        <List>
          <li>Find skins by look, component or words, such as a retro button or a dark background.</li>
          <li>Give a component's props, which are the same for every one of its skins, with example code.</li>
          <li>Install a skin: the command, the import, and what to know first, such as a font it brings or a mode it is drawn for.</li>
          <li>Swap a skin for another look of the same component. Only the import changes.</li>
          <li>Turn any colour into the CSS that recolours every skin, with its contrast checked in light and dark.</li>
        </List>
        <P>
          Its answers come from the same files as this site, so they always match the skins you can install. Try asking your agent to add a
          glass navbar and make the site emerald.
        </P>
      </Section>

      <Section id="shadcn" title="With the shadcn CLI">
        <P>
          To name skins as <C>@skins/button-glass</C> in the shadcn CLI and its MCP server, add the registry to <C>components.json</C>. Then{" "}
          <C>npx shadcn@latest add @skins/button-glass</C> works like the full address in <A to="/docs/installation">Installation</A>.
        </P>
        <CodeBlock title="components.json" code={registries} />
      </Section>
    </DocPage>
  );
}
