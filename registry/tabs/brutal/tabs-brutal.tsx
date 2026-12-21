"use client";

import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { motion, useReducedMotion, type Transition } from "motion/react";
import { useEffect, useId, useRef, useState, type ComponentPropsWithRef, type ReactNode } from "react";

type Size = "sm" | "md";

export interface TabItem {
  /** The text on the tab. */
  label: string;
  /** What its panel shows. */
  content?: ReactNode;
  /** Tells tabs apart when two labels match. The label if you leave it out. */
  value?: string;
}

export type TabsProps = Omit<ComponentPropsWithRef<"div">, "defaultValue" | "onChange" | "children"> & {
  /** The tabs, in order. Each has a label and the content of its panel, and a value when two labels match. */
  items?: TabItem[];
  /** The open tab, when you control it. Pair it with onValueChange. */
  value?: string;
  /** The tab open when it first renders. The first one if you leave it out. */
  defaultValue?: string;
  /** Called with the value of the newly opened tab. */
  onValueChange?: (value: string) => void;
  /** Tabs 32 or 40 pixels tall. */
  size?: Size;
};

/*
 * Brutal: one thick ink frame with a hard shadow, split into tabs by solid ink lines. The open tab fills
 * its whole cell with your colour and the block slides between cells. The panel is a second ink frame
 * under the row, and it glides to the height of each tab's content. Labels are bold capitals.
 */
// One column up to 24rem wide, so it keeps one width whichever tab is open.
const ROOT =
  "grid w-full max-w-96 grid-cols-[minmax(0,24rem)]";

const LIST =
  "relative inline-flex max-w-full justify-self-start items-stretch border-2 border-sk-ink bg-sk-surface " +
  "shadow-[4px_4px_0_0_var(--sk-ink)]";

// The focus ring sits 4px out, past the 2px ink line and a 2px gap, as on the Brutal button. Drawn any
// closer it lands on the ink line and disappears against a block in your colour.
const TAB =
  "relative flex cursor-pointer items-center justify-center whitespace-nowrap select-none border-l-2 " +
  "border-sk-ink first:border-l-0 text-xs font-bold tracking-wider uppercase text-sk-ink " +
  "transition-colors duration-(--sk-motion-fast) ease-sk-out hover:not-data-active:bg-sk-hue-50 " +
  "dark:hover:not-data-active:bg-sk-raised data-active:text-sk-accent-fg data-disabled:cursor-not-allowed " +
  "data-disabled:opacity-45 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-4 " +
  "focus-visible:outline-sk-ring";

// The block under the open tab. It fills the cell inside the ink lines, so they stay crisp as it slides.
const THUMB =
  "absolute inset-0 bg-sk-accent";

// The ink frame around the panels. It clips them while its height glides, and shows the focus ring
// when the open panel has keyboard focus.
const FRAME =
  "mt-4 overflow-hidden border-2 border-sk-ink bg-sk-surface shadow-[4px_4px_0_0_var(--sk-ink)] " +
  "has-[[role=tabpanel]:focus-visible]:outline-2 has-[[role=tabpanel]:focus-visible]:outline-offset-2 " +
  "has-[[role=tabpanel]:focus-visible]:outline-sk-ring";

// The panels share one cell, so the old one fades out where the new one fades in.
const PANELS =
  "grid";

const PANEL =
  "col-start-1 row-start-1 self-start p-4 text-sm/6 text-sk-ink outline-none " +
  "transition-opacity duration-(--sk-motion-base) ease-sk-out data-ending-style:duration-(--sk-motion-base-exit) " +
  "data-starting-style:opacity-0 data-ending-style:opacity-0";

const SIZES: Record<Size, { list: string; tab: string }> = {
  sm: { list: "", tab: "h-7 px-3" },
  md: { list: "", tab: "h-9 px-4" },
};

const SLIDE: Transition = { type: "spring", duration: 0.35, bounce: 0 };

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

export function Tabs({ items = [], value, defaultValue, onValueChange, size, className, ...rest }: TabsProps) {
  const id = useId();
  const still = useReducedMotion();
  const valueOf = (item: TabItem) => item.value ?? item.label;
  const [own, setOwn] = useState(defaultValue || (items[0] && valueOf(items[0])));
  const current = value ?? own;
  const s = SIZES[size === "sm" ? "sm" : "md"];
  // The open panel is measured, and the box holding the panels glides to its height when the tab
  // changes, so the content below moves smoothly. When text rewraps it follows at once.
  const [open, setOpen] = useState<HTMLDivElement | null>(null);
  const [box, setBox] = useState<{ height: number | "auto"; glide: boolean }>({ height: "auto", glide: false });
  const switched = useRef(false);
  useEffect(() => {
    if (!open) return;
    const watch = new ResizeObserver(() => {
      setBox({ height: open.offsetHeight, glide: switched.current });
      switched.current = false;
    });
    watch.observe(open);
    return () => watch.disconnect();
  }, [open]);
  const panels = (
    <motion.div className={PANELS} initial={false} animate={{ height: box.height }} transition={box.glide && !still ? SLIDE : { duration: 0 }}>
      {items.map((item) => (
        <BaseTabs.Panel key={valueOf(item)} value={valueOf(item)} ref={current === valueOf(item) ? setOpen : undefined} className={PANEL}>
          {item.content}
        </BaseTabs.Panel>
      ))}
    </motion.div>
  );
  return (
    <BaseTabs.Root
      {...rest}
      value={current}
      onValueChange={(next) => {
        switched.current = true;
        setOwn(String(next));
        onValueChange?.(String(next));
      }}
      className={join(ROOT, className)}
    >
      <BaseTabs.List activateOnFocus className={join(LIST, s.list)}>
        {items.map((item) => (
          <BaseTabs.Tab key={valueOf(item)} value={valueOf(item)} className={join(TAB, s.tab)}>
            {current === valueOf(item) && (
              <motion.span aria-hidden="true" layoutId={`${id}-thumb`} initial={false} className={THUMB} transition={still ? { duration: 0 } : SLIDE} />
            )}
            <span className="relative">{item.label}</span>
          </BaseTabs.Tab>
        ))}
      </BaseTabs.List>
      <div className={FRAME}>{panels}</div>
    </BaseTabs.Root>
  );
}
