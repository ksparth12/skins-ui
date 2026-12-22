"use client";

import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import type { ComponentPropsWithRef, ReactNode } from "react";

export interface AccordionItem {
  /** The heading that opens and closes it. */
  title: string;
  /** What it shows when open. */
  content?: ReactNode;
  /** Tells items apart when two titles match. The title if you leave it out. */
  value?: string;
}

export type AccordionProps = Omit<ComponentPropsWithRef<"div">, "defaultValue" | "onChange" | "children"> & {
  /** The items, in order. Each has a title, the content it shows when open, and a value when two titles match. */
  items?: AccordionItem[];
  /** Lets more than one item stay open. Otherwise opening one closes the rest. */
  multiple?: boolean;
  /** The open items, when you control them. Pair it with onValueChange. */
  value?: string[];
  /** The item open when it first renders, or a list of them with multiple. All closed if you leave it out. */
  defaultValue?: string | string[];
  /** Called with the values of the open items whenever one opens or closes. */
  onValueChange?: (value: string[]) => void;
};

/*
 * Glass: a frosted pane that blurs what is behind it, lit by a bright rim on top, with rows split by
 * soft white lines. Each chevron sits in a small glossy bead that turns over as its row opens.
 */
// One column up to 24rem wide, so it keeps one width whichever rows are open.
const ROOT =
  "relative isolate grid w-full max-w-96 grid-cols-[minmax(0,24rem)] overflow-hidden rounded-2xl bg-white/45 " +
  "px-5 py-1.5 backdrop-blur-xl backdrop-saturate-150 inset-ring inset-ring-white/70 inset-shadow-[0_1px_0_0] " +
  "inset-shadow-white shadow-[0_1px_2px_0,0_12px_32px_-16px] shadow-black/25 before:pointer-events-none " +
  "before:absolute before:inset-x-px before:top-px before:-z-10 before:h-1/2 before:rounded-t-[inherit] " +
  "before:bg-linear-to-b before:from-white/18 before:to-transparent dark:bg-black/30 dark:inset-ring-white/16 " +
  "dark:inset-shadow-white/30 dark:shadow-black/60";

const ITEM =
  "border-t border-white/60 first:border-t-0 dark:border-white/10";

// It reaches a little past the column on each side, so the focus ring keeps clear of the text.
const TRIGGER =
  "group -mx-1.5 flex w-[calc(100%+0.75rem)] cursor-pointer items-center justify-between gap-4 rounded-lg px-1.5 " +
  "py-3 text-left text-sm/6 font-medium text-sk-ink select-none focus-visible:outline-2 " +
  "focus-visible:outline-offset-2 " +
  "focus-visible:outline-sk-ring data-disabled:cursor-not-allowed data-disabled:opacity-45";

// The bead stays still, so its shadow stays underneath; only the chevron inside it turns over.
const BEAD =
  "grid size-6 shrink-0 place-items-center rounded-full bg-white/60 text-sk-ink/70 inset-ring inset-ring-white " +
  "shadow-[0_1px_2px_0] shadow-black/15 transition-[background-color,color] duration-(--sk-motion-fast) " +
  "ease-sk-out group-hover:bg-white/85 group-hover:text-sk-ink dark:bg-white/12 dark:inset-ring-white/15 " +
  "dark:group-hover:bg-white/20";

const ICON =
  "size-4 transition-[rotate] duration-(--sk-motion-slow) ease-sk-out group-data-panel-open:rotate-180 " +
  "motion-reduce:transition-none";

// The panel's height glides between closed and the height of its content, and the content fades in as
// it settles a few pixels down. Opening and closing take the same time, so when one row closes as another
// opens the stack changes height in one smooth move. Under reduced motion the height changes at once and
// only the fade stays.
const PANEL =
  "group/panel h-(--accordion-panel-height) overflow-hidden transition-[height] duration-(--sk-motion-slow) " +
  "ease-sk-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none";

const CONTENT =
  "pb-4 text-sm/6 text-sk-ink/75 dark:text-sk-ink/85 " +
  "transition-[opacity,translate] duration-(--sk-motion-slow) ease-sk-out group-data-starting-style/panel:opacity-0 " +
  "motion-safe:group-data-starting-style/panel:-translate-y-1.5 group-data-ending-style/panel:opacity-0 " +
  "group-data-ending-style/panel:duration-(--sk-motion-slow-exit)";

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

const list = (v: string | string[] | undefined) => (v === undefined || v === "" ? [] : Array.isArray(v) ? v : [v]);

function Chevron({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Accordion({ items = [], multiple = false, value, defaultValue, onValueChange, className, ...rest }: AccordionProps) {
  const valueOf = (item: AccordionItem) => item.value ?? item.title;
  return (
    <BaseAccordion.Root
      {...rest}
      multiple={multiple}
      value={value}
      defaultValue={list(defaultValue)}
      onValueChange={onValueChange ? (next) => onValueChange(next.map(String)) : undefined}
      className={join(ROOT, className)}
    >
      {items.map((item) => (
        <BaseAccordion.Item key={valueOf(item)} value={valueOf(item)} className={ITEM}>
          <BaseAccordion.Header className="m-0">
            <BaseAccordion.Trigger className={TRIGGER}>
              {item.title}
              <span className={BEAD}>
                <Chevron className={ICON} />
              </span>
            </BaseAccordion.Trigger>
          </BaseAccordion.Header>
          <BaseAccordion.Panel className={PANEL}>
            <div className={CONTENT}>{item.content}</div>
          </BaseAccordion.Panel>
        </BaseAccordion.Item>
      ))}
    </BaseAccordion.Root>
  );
}
