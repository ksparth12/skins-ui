import { Dialog } from "@base-ui/react/dialog";
import { useRef, useState } from "react";
import { CheckIcon, ClearIcon, CopyIcon, SparkleIcon } from "~/components/icons";
import { Panel, PanelLabel } from "~/components/panel";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sk-ring";

/** The site's quiet raised button, as on the GitHub star. */
const button =
  "group inline-flex h-8 items-center gap-2 rounded-md bg-white px-2.5 text-[13px] font-medium text-sk-ink shadow-xs inset-ring inset-ring-black/12 transition-colors duration-100 hover:bg-neutral-50 active:bg-neutral-100 dark:bg-white/10 dark:shadow-none dark:inset-ring-0 dark:hover:bg-white/[0.14] dark:active:bg-white/[0.18]";

/** What a person pastes into their agent so it connects the server itself. */
export const agentPrompt = (url: string) =>
  `Add the Skins UI MCP server to my MCP config.

- Name: skins-ui
- URL: ${url}
- Transport: streamable HTTP, no key or sign in

Put it where this client reads MCP servers from and keep any servers already there. Then tell me if I need to reload for its tools to show up.
`;

/** A button that opens the prompt to hand the setup to a coding agent. */
export function AskAgent({ url }: { url: string }) {
  const prompt = agentPrompt(url);
  const [copied, setCopied] = useState(false);
  const copy = useRef<HTMLButtonElement>(null);
  return (
    <Dialog.Root onOpenChange={(open) => !open && setCopied(false)}>
      <Dialog.Trigger className={`${button} ${focus}`}>
        <SparkleIcon className="size-4 text-sk-muted transition-colors duration-150 group-hover:text-sk-ink" />
        Ask your agent to do it
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/40 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup initialFocus={copy} className="fixed top-1/2 left-1/2 z-50 grid max-h-[calc(100dvh-2rem)] w-[min(34rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 gap-4 overflow-y-auto rounded-[18px] bg-site-panel p-5 text-sk-ink shadow-sk-modal ring-1 ring-sk-hairline transition-[opacity,scale] duration-150 ease-sk-out data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
          <div className="flex items-start justify-between gap-4">
            <div className="grid gap-1">
              <Dialog.Title className="text-lg font-semibold">Ask your agent to do it</Dialog.Title>
              <Dialog.Description className="text-sm text-pretty text-sk-muted">
                Paste this into Claude Code, Cursor, Codex or any coding agent. It adds the server to the config it reads.
              </Dialog.Description>
            </div>
            <Dialog.Close aria-label="Close" className={`-mt-1 -mr-1 grid size-8 shrink-0 place-items-center rounded-lg text-sk-muted hover:bg-sk-hover hover:text-sk-ink ${focus}`}>
              <ClearIcon className="size-4" />
            </Dialog.Close>
          </div>
          <Panel header={<PanelLabel>prompt</PanelLabel>}>
            <p className="px-4 py-3 font-sk-mono text-[13px]/6 break-words whitespace-pre-wrap text-neutral-700 dark:text-neutral-300">{prompt.trim()}</p>
          </Panel>
          <div className="flex justify-end">
            <button
              ref={copy}
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(prompt);
                setCopied(true);
              }}
              className={`${button} ${focus}`}
            >
              {copied ? <CheckIcon className="size-4" /> : <CopyIcon className="size-4 text-sk-muted transition-colors duration-150 group-hover:text-sk-ink" />}
              {copied ? "Copied" : "Copy prompt"}
              <span className="sr-only" aria-live="polite">{copied ? "Prompt copied" : ""}</span>
            </button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
