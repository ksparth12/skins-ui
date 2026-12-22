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
 * Brutal: one thick ink frame with a hard shadow, split into rows by solid ink lines. An open row's
 * heading fills with your colour, edge to edge, and its plus turns into a cross. Headings are bold
 * capitals.
 */
// One column up to 24rem wide, so it keeps one width whichever rows are open.
const ROOT =
  "grid w-full max-w-96 grid-cols-[minmax(0,24rem)] border-2 border-sk-ink bg-sk-surface shadow-[4px_4px_0_0_var(--sk-ink)]";

const ITEM =
  "border-t-2 border-sk-ink first:border-t-0";

// The focus ring sits 4px out, past the 2px ink line and a 2px gap, as on the Brutal button. Drawn any
// closer it lands on the ink line and disappears against a block in your colour.
const TRIGGER =
  "group flex min-h-12 w-full cursor-pointer items-center justify-between gap-4 px-4 py-3 text-left text-xs/5 " +
  "font-bold tracking-wider uppercase text-sk-ink select-none transition-colors duration-(--sk-motion-fast) " +
  "ease-sk-out hover:not-data-panel-open:bg-sk-hue-50 dark:hover:not-data-panel-open:bg-sk-raised " +
  "data-panel-open:bg-sk-accent data-panel-open:text-sk-accent-fg focus-visible:relative focus-visible:z-10 " +
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sk-ring " +
  "data-disabled:cursor-not-allowed data-disabled:opacity-45";

const ICON =
  "size-4 shrink-0 transition-[rotate] duration-(--sk-motion-slow) ease-sk-out group-data-panel-open:rotate-45 " +
  "motion-reduce:transition-none";

// The panel's height glides between closed and the height of its content, and the content fades in as
// it settles a few pixels down. Opening and closing take the same time, so when one row closes as another
// opens the stack changes height in one smooth move. Under reduced motion the height changes at once and
// only the fade stays.
const PANEL =
  "group/panel h-(--accordion-panel-height) overflow-hidden transition-[height] duration-(--sk-motion-slow) " +
  "ease-sk-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none";

const CONTENT =
  "border-t-2 border-sk-ink px-4 py-3.5 text-sm/6 text-sk-ink " +
  "transition-[opacity,translate] duration-(--sk-motion-slow) ease-sk-out group-data-starting-style/panel:opacity-0 " +
  "motion-safe:group-data-starting-style/panel:-translate-y-1.5 group-data-ending-style/panel:opacity-0 " +
  "group-data-ending-style/panel:duration-(--sk-motion-slow-exit)";

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

const list = (v: string | string[] | undefined) => (v === undefined || v === "" ? [] : Array.isArray(v) ? v : [v]);

function Plus({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M8 2.5v11M2.5 8h11" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" />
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
              <Plus className={ICON} />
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
