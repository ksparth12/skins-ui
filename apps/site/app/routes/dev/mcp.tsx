/**
 * Calls this server's own /mcp the way an agent does, to see what a change to the MCP server returns
 * before an agent does. Served by the dev server only: /dev/mcp
 *
 * Every call shows its result as the site would show it, and the JSON-RPC that went over the wire.
 */
import { Tabs } from "@base-ui/react/tabs";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { Toggle } from "@base-ui/react/toggle";
import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { AppShell } from "~/components/app-shell";
import { CodeBlock, CommandBlock, runCommand } from "~/components/code-block";
import { ChevronIcon, FileIcon, ReplayIcon, SparkleIcon, TerminalIcon } from "~/components/icons";
import { Panel, PanelLabel } from "~/components/panel";
import { TabPill } from "~/components/tab-pill";
import { registry } from "~/lib/registry";

export const meta = () => [{ title: "MCP inspector" }, { name: "robots", content: "noindex" }];

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sk-ring";

/* ---------------- Talking to /mcp ---------------- */

const PROTOCOL = "2025-06-18";

interface Exchange {
  request: object;
  response: unknown;
  status: number;
  ms: number;
}

type Call<T> = { state: "idle" } | { state: "busy"; last?: Exchange & { data: T } } | { state: "done"; exchange: Exchange; data: T } | { state: "failed"; message: string; exchange?: Exchange };

let nextId = 1;

/** One JSON-RPC call. The server answers as JSON or as one server-sent event, so both are read. */
async function rpc(method: string, params: object): Promise<Exchange & { result: any }> {
  const request = { jsonrpc: "2.0", id: nextId++, method, params };
  const start = performance.now();
  const res = await fetch("/mcp", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream", "Mcp-Protocol-Version": PROTOCOL },
    body: JSON.stringify(request),
  });
  const text = await res.text();
  const ms = Math.round(performance.now() - start);
  const line = text.split("\n").find((l) => l.startsWith("data: "));
  const response = JSON.parse(line ? line.slice(6) : text);
  const exchange = { request, response, status: res.status, ms };
  if (!res.ok || response.error) throw Object.assign(new Error(response.error?.message ?? `HTTP ${res.status}`), { exchange });
  return { ...exchange, result: response.result };
}

/** Runs one kind of call, keeping the last answer on screen while the next one loads, so nothing jumps. */
function useCall<T>(run: (arg: string) => Promise<Exchange & { data: T }>) {
  const [call, setCall] = useState<Call<T>>({ state: "idle" });
  const latest = useRef(0);
  const go = useCallback(
    async (arg: string) => {
      const mine = ++latest.current;
      setCall((c) => ({ state: "busy", last: c.state === "done" ? { ...c.exchange, data: c.data } : c.state === "busy" ? c.last : undefined }));
      try {
        const { data, ...exchange } = await run(arg);
        if (mine === latest.current) setCall({ state: "done", exchange, data });
      } catch (e) {
        if (mine === latest.current) setCall({ state: "failed", message: (e as Error).message, exchange: (e as { exchange?: Exchange }).exchange });
      }
    },
    [run],
  );
  return [call, go] as const;
}

/* ---------------- The registry, for the pickers ---------------- */

const components = registry.map((e) => ({ name: e.spec.name, title: e.spec.title }));

/** The looks that span components, most common first, with how many come in each. A look only one component has is no style to gather. */
const styles = (() => {
  const count = new Map<string, number>();
  for (const e of registry) for (const s of e.skins) count.set(s.slug, (count.get(s.slug) ?? 0) + 1);
  return [...count].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).filter(([, n]) => n > 1).map(([slug, n]) => ({ slug, n }));
})();

const skinNames = registry.flatMap((e) => e.skins.map((s) => s.name));
const skinGroups = registry.map((e) => ({ component: e.spec.title, skins: e.skins.map((s) => s.name) }));

/* ---------------- Page ---------------- */

interface ServerInfo {
  name: string;
  version: string;
  tools: number;
  resources: number;
  prompts: number;
  ms: number;
}

export default function McpInspector() {
  const [server, setServer] = useState<ServerInfo | "failed" | undefined>();
  const tabs = useId();
  const [tab, setTab] = useState("style");

  const connect = useCallback(async () => {
    setServer(undefined);
    try {
      const start = performance.now();
      const init = await rpc("initialize", { protocolVersion: PROTOCOL, capabilities: {}, clientInfo: { name: "skins-ui-inspector", version: "1" } });
      const [tools, resources, prompts] = await Promise.all([rpc("tools/list", {}), rpc("resources/list", {}), rpc("prompts/list", {})]);
      setServer({
        name: init.result.serverInfo.name,
        version: init.result.serverInfo.version,
        tools: tools.result.tools.length,
        resources: resources.result.resources.length,
        prompts: prompts.result.prompts.length,
        ms: Math.round(performance.now() - start),
      });
    } catch {
      setServer("failed");
    }
  }, []);
  useEffect(() => void connect(), [connect]);

  return (
    <AppShell>
      <main className="mx-auto max-w-5xl px-5 pt-8 pb-16 lg:px-8 lg:pt-12">
        <p className="font-sk-mono text-xs text-sk-muted">dev only</p>
        <h1 className="mt-1 text-3xl/10 font-semibold sm:text-4xl/11">MCP inspector</h1>
        <p className="mt-2 max-w-2xl text-base text-pretty text-sk-muted">
          Calls this server's <code className="font-sk-mono text-[0.9em] text-sk-ink">/mcp</code> the way an agent does, so you can see what a change
          returns before an agent does.
        </p>

        <div className="mt-8">
          <Connection server={server} onRetry={connect} />
        </div>

        <Tabs.Root value={tab} onValueChange={(v) => setTab(v as string)} className="mt-10 grid grid-cols-1 gap-5">
          <Tabs.List aria-label="Call" className="flex w-fit max-w-full items-center gap-0.5 overflow-x-auto rounded-lg bg-neutral-100/80 p-0.5 ring-1 ring-neutral-200/80 dark:bg-neutral-900/50 dark:ring-white/[0.08]">
            {[
              { value: "style", kind: "tool", label: "get_style" },
              { value: "source", kind: "resource", label: "skins://skin/{name}" },
              { value: "prompt", kind: "prompt", label: "restyle" },
            ].map((t) => (
              <Tabs.Tab
                key={t.value}
                value={t.value}
                className={`relative inline-flex h-8 shrink-0 items-center gap-2 rounded-md px-3 text-[13px] text-neutral-600 transition-colors duration-150 hover:text-neutral-900 data-active:text-neutral-950 dark:text-neutral-400 dark:hover:text-white dark:data-active:text-white ${focus}`}
              >
                {t.value === tab && <TabPill group={tabs} />}
                <span className="relative hidden text-[11px] text-sk-muted sm:inline">{t.kind}</span>
                <span className="relative font-sk-mono text-xs">{t.label}</span>
              </Tabs.Tab>
            ))}
          </Tabs.List>
          <Tabs.Panel value="style" keepMounted className="data-hidden:hidden">
            <StyleCall />
          </Tabs.Panel>
          <Tabs.Panel value="source" keepMounted className="data-hidden:hidden">
            <SourceCall />
          </Tabs.Panel>
          <Tabs.Panel value="prompt" keepMounted className="data-hidden:hidden">
            <PromptCall />
          </Tabs.Panel>
        </Tabs.Root>
      </main>
    </AppShell>
  );
}

/* ---------------- Connection ---------------- */

function Connection({ server, onRetry }: { server: ServerInfo | "failed" | undefined; onRetry: () => void }) {
  const ok = server && server !== "failed";
  const stats: Array<[string, number | undefined]> = [
    ["tools", ok ? server.tools : undefined],
    ["resources", ok ? server.resources : undefined],
    ["prompts", ok ? server.prompts : undefined],
  ];
  return (
    <Panel
      header={
        <>
          <PanelLabel icon={<TerminalIcon className="size-4" />}>POST /mcp</PanelLabel>
          <span className="flex h-7 shrink-0 items-center gap-2 px-1.5 font-sk-mono text-xs whitespace-nowrap text-neutral-600 dark:text-neutral-400" aria-live="polite">
            <span className="relative flex size-2">
              {ok && <span className="absolute inset-0 animate-ping rounded-full bg-sk-success/60 motion-reduce:hidden" />}
              <span className={`relative size-2 rounded-full ${ok ? "bg-sk-success" : server === "failed" ? "bg-sk-danger" : "bg-neutral-400"}`} />
            </span>
            {ok ? `${server.name} ${server.version} · ${server.ms} ms` : server === "failed" ? "no answer" : "connecting"}
          </span>
        </>
      }
    >
      {server === "failed" ? (
        <div className="flex min-h-24 flex-wrap items-center justify-between gap-4 px-5 py-4">
          <p className="text-[15px]/7 text-neutral-700 dark:text-neutral-300">The dev server's /mcp did not answer. Is the server running?</p>
          <RaisedButton onClick={onRetry}>
            <ReplayIcon className="size-4 text-sk-muted" />
            Try again
          </RaisedButton>
        </div>
      ) : (
        <dl className="grid min-h-24 grid-cols-2 divide-neutral-200/80 sm:grid-cols-4 sm:divide-x dark:divide-white/[0.08]">
          {stats.map(([label, n]) => (
            <Stat key={label} label={label} value={n} />
          ))}
          <Stat label="protocol" value={ok ? PROTOCOL : undefined} />
        </dl>
      )}
    </Panel>
  );
}

function Stat({ label, value }: { label: string; value: number | string | undefined }) {
  return (
    <div className="grid content-center gap-1 px-5 py-4">
      <dt className="font-sk-mono text-xs text-sk-muted">{label}</dt>
      <dd className="flex h-8 items-center">
        {value === undefined ? (
          <span className="h-5 w-12 animate-pulse rounded-md bg-neutral-200/80 motion-reduce:animate-none dark:bg-white/[0.08]" />
        ) : (
          <span className={`tabular-nums ${typeof value === "number" ? "text-2xl font-medium tracking-tight" : "font-sk-mono text-[13px]"}`}>{value}</span>
        )}
      </dd>
    </div>
  );
}

/* ---------------- get_style ---------------- */

interface StyleResult {
  style: string;
  title: string;
  skins: Array<{ name: string; component: string; title: string }>;
  missing: string[];
  install: string;
  packages: string[];
  notes: string[];
}

const callStyle = async (style: string) => {
  const r = await rpc("tools/call", { name: "get_style", arguments: { style } });
  return { ...r, data: r.result.structuredContent as StyleResult };
};

function StyleCall() {
  const [call, go] = useCall(callStyle);
  const [style, setStyle] = useState("brutal");
  useEffect(() => void go(style), [go, style]);
  const shown = call.state === "done" ? call.data : call.state === "busy" ? call.last?.data : undefined;
  const has = useMemo(() => new Map(shown?.skins.map((s) => [s.component, s.name])), [shown]);

  return (
    <div className="grid grid-cols-1 gap-5">
      <Intro>One look across every component, the components that lack it, and one command that installs them all.</Intro>
      <StylePicker value={style} onChange={setStyle} label="Style" />
      <Panel
        header={
          <>
            <PanelLabel icon={<SparkleIcon className="size-4" />}>{shown ? `${shown.style}: ${has.size} of ${components.length} components` : "get_style"}</PanelLabel>
            <Timing call={call} />
          </>
        }
      >
        {call.state === "failed" ? (
          <Failure message={call.message} onRetry={() => go(style)} />
        ) : (
          // Each cell draws its own right and bottom edge; the edges on the panel's sides are clipped away.
          <ul aria-busy={call.state === "busy"} className="-mr-px -mb-px grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
            {components.map((c) => {
              const name = has.get(c.name);
              return (
                <li key={c.name} className="grid min-h-16 content-center gap-0.5 border-r border-b border-neutral-200/80 px-4 py-3 dark:border-white/[0.06]">
                  <span className={`flex items-center gap-2 text-[13px] font-medium transition-colors duration-200 ${name ? "text-sk-ink" : "text-sk-muted"}`}>
                    <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full transition-colors duration-200 ${name ? "bg-sk-accent" : "bg-transparent ring-1 ring-neutral-300 dark:ring-white/20"}`} />
                    {c.title}
                  </span>
                  <span className="truncate pl-3.5 font-sk-mono text-[11px] text-sk-muted">{shown ? (name ?? "not in this style") : " "}</span>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
      {/* The install block is always here, so the page does not grow when the first answer lands. */}
      <CommandBlock commands={runCommand(shown ? shown.install.replace(/^npx /, "") : "shadcn@latest add @skins/...")} />
      <Wire call={call} />
    </div>
  );
}

/* ---------------- skins://skin/{name} ---------------- */

const callSource = async (name: string) => {
  const r = await rpc("resources/read", { uri: `skins://skin/${name}` });
  return { ...r, data: r.result.contents[0].text as string };
};

function SourceCall() {
  const [call, go] = useCall(callSource);
  const [name, setName] = useState("button-brutal");
  useEffect(() => void go(name), [go, name]);
  const shown = call.state === "done" ? call.data : call.state === "busy" ? call.last?.data : undefined;
  

  return (
    <div className="grid grid-cols-1 gap-5">
      <Intro>A skin's source, the same file the CLI writes into a project. Agents read it to restyle a copy without a second request.</Intro>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-[15rem_minmax(0,1fr)]">
        <Panel header={<PanelLabel>{`resources/list · ${skinNames.length}`}</PanelLabel>} innerClassName="h-[28rem]">
          <div role="listbox" aria-label="Skin" className="absolute inset-0 overflow-y-auto overscroll-contain p-1.5 scroll-fade-y">
            {skinGroups.map(({ component, skins }) => (
              <div key={component} role="group" aria-label={component} className="pb-2">
                <p aria-hidden="true" className="px-2.5 pt-2 pb-1 text-[11px] font-medium text-sk-muted">{component}</p>
                {skins.map((skin) => (
                  <button
                    key={skin}
                    type="button"
                    role="option"
                    aria-selected={skin === name}
                    onClick={() => setName(skin)}
                    className={`flex h-8 w-full items-center rounded-md px-2.5 text-left font-sk-mono text-xs transition-colors duration-100 ${
                      skin === name
                        ? "bg-white text-neutral-950 shadow-[0_1px_2px_rgb(0_0_0/0.08)] ring-[0.5px] ring-black/[0.06] dark:bg-neutral-800 dark:text-white dark:ring-white/[0.06]"
                        : "text-neutral-600 hover:bg-neutral-200/50 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-white/[0.05] dark:hover:text-white"
                    } ${focus}`}
                  >
                    {skin}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </Panel>
        <div className="grid min-w-0 grid-rows-[auto_minmax(0,1fr)]">
          {call.state === "failed" ? (
            <Panel header={<PanelLabel icon={<FileIcon className="size-4" />}>{`${name}.tsx`}</PanelLabel>} innerClassName="h-[28rem]">
              <Failure message={call.message} onRetry={() => go(name)} />
            </Panel>
          ) : (
            <div className={`transition-opacity duration-150 ${call.state === "busy" ? "opacity-60" : ""}`}>
              <CodeBlock title={`${name}.tsx`} code={shown ?? "\n"} scroll innerClassName="h-[28rem]" />
            </div>
          )}
        </div>
      </div>
      <Wire call={call} />
    </div>
  );
}

/* ---------------- restyle ---------------- */

const callPrompt = async (style: string) => {
  const r = await rpc("prompts/get", { name: "restyle", arguments: { style } });
  return { ...r, data: r.result.messages.map((m: { content: { text: string } }) => m.content.text).join("\n\n") as string };
};

function PromptCall() {
  const [call, go] = useCall(callPrompt);
  const [style, setStyle] = useState("glass");
  useEffect(() => void go(style), [go, style]);
  const shown = call.state === "done" ? call.data : call.state === "busy" ? call.last?.data : undefined;

  return (
    <div className="grid grid-cols-1 gap-5">
      <Intro>The message a client puts in front of its agent when someone picks the restyle prompt and a style.</Intro>
      <StylePicker value={style} onChange={setStyle} label="Style" />
      <Panel header={<><PanelLabel>user message</PanelLabel><Timing call={call} /></>} innerClassName="min-h-56">
        {call.state === "failed" ? (
          <Failure message={call.message} onRetry={() => go(style)} />
        ) : (
          <p className={`px-5 py-4 font-sk-mono text-[13px]/6 break-words whitespace-pre-wrap text-neutral-700 transition-opacity duration-150 dark:text-neutral-300 ${call.state === "busy" ? "opacity-60" : ""}`}>
            {shown?.trim() ?? " "}
          </p>
        )}
      </Panel>
      <Wire call={call} />
    </div>
  );
}

/* ---------------- Shared parts ---------------- */

function Intro({ children }: { children: ReactNode }) {
  return <p className="max-w-2xl text-[15px]/7 text-pretty text-neutral-700 dark:text-neutral-300">{children}</p>;
}

/** The styles as a row of pills, each with how many components come in it. The chosen pill glides. */
function StylePicker({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  const group = useId();
  return (
    <ToggleGroup
      aria-label={label}
      value={[value]}
      onValueChange={(v) => v[0] && onChange(v[0] as string)}
      className="flex flex-wrap gap-1"
    >
      {styles.map((s) => (
        <Toggle
          key={s.slug}
          value={s.slug}
          className={`relative inline-flex h-8 items-center gap-2 rounded-full px-3 text-[13px] text-neutral-600 ring-1 ring-neutral-200/80 transition-colors duration-150 hover:text-neutral-900 data-pressed:text-neutral-950 data-pressed:ring-transparent dark:text-neutral-400 dark:ring-white/[0.08] dark:hover:text-white dark:data-pressed:text-white ${focus}`}
        >
          {s.slug === value && <TabPill group={group} round />}
          <span className="relative">{s.slug}</span>
          <span className="relative font-sk-mono text-[11px] text-sk-muted tabular-nums">{s.n}</span>
        </Toggle>
      ))}
    </ToggleGroup>
  );
}

function Timing({ call }: { call: Call<unknown> }) {
  const exchange = call.state === "done" ? call.exchange : call.state === "failed" ? call.exchange : undefined;
  return (
    <span className="flex h-7 shrink-0 items-center gap-2 px-1.5 font-sk-mono text-xs whitespace-nowrap text-neutral-600 tabular-nums dark:text-neutral-400" aria-live="polite">
      {call.state === "busy" ? "calling" : exchange ? `${exchange.status} · ${exchange.ms} ms` : ""}
    </span>
  );
}

function Failure({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="grid min-h-40 place-content-center justify-items-center gap-3 px-5 py-6 text-center">
      <p className="max-w-md text-[15px]/7 text-pretty text-neutral-700 dark:text-neutral-300">{message}</p>
      <RaisedButton onClick={onRetry}>
        <ReplayIcon className="size-4 text-sk-muted" />
        Try again
      </RaisedButton>
    </div>
  );
}

/** The JSON-RPC that went over the wire, folded away until asked for. */
function Wire({ call }: { call: Call<unknown> }) {
  const [open, setOpen] = useState(false);
  const exchange = call.state === "done" ? call.exchange : call.state === "failed" ? call.exchange : call.state === "busy" ? call.last : undefined;
  const id = useId();
  return (
    <div className="grid grid-cols-1 gap-3">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className={`group flex h-8 w-fit items-center gap-1.5 rounded-md px-1.5 -ml-1.5 text-[13px] text-sk-muted transition-colors duration-100 hover:text-sk-ink ${focus}`}
      >
        <ChevronIcon className={`size-3.5 transition-transform duration-200 ease-sk-out motion-reduce:transition-none ${open ? "rotate-90" : ""}`} />
        JSON-RPC
      </button>
      {open && (
        <div id={id} className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <CodeBlock title="request.json" code={exchange ? JSON.stringify(exchange.request, null, 2) : "\n"} scroll innerClassName="h-80" />
          <CodeBlock title="response.json" code={exchange ? JSON.stringify(exchange.response, null, 2) : "\n"} scroll innerClassName="h-80" />
        </div>
      )}
    </div>
  );
}

function RaisedButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group inline-flex h-8 items-center gap-2 rounded-md bg-white px-2.5 text-[13px] font-medium text-sk-ink shadow-xs inset-ring inset-ring-black/12 transition-colors duration-100 hover:bg-neutral-50 active:bg-neutral-100 dark:bg-white/10 dark:shadow-none dark:inset-ring-0 dark:hover:bg-white/[0.14] ${focus}`}
    >
      {children}
    </button>
  );
}
