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
 * Glass: a frosted track that blurs what is behind it, with a glossy bead of glass that slides to the
 * open tab. The panel is a frosted pane under the row, lit by the same bright rim on top, and it glides
 * to the height of each tab's content.
 */
// One column up to 24rem wide, so it keeps one width whichever tab is open.
const ROOT =
  "grid w-full max-w-96 grid-cols-[minmax(0,24rem)]";

const LIST =
  "relative inline-flex max-w-full justify-self-start items-center rounded-full bg-white/35 backdrop-blur-md " +
  "backdrop-saturate-150 inset-ring inset-ring-white/60 inset-shadow-[0_1px_2px_0] inset-shadow-black/10 " +
  "dark:bg-black/25 dark:inset-ring-white/15";

const TAB =
  "relative flex cursor-pointer items-center justify-center rounded-full whitespace-nowrap select-none " +
  "font-medium text-sk-ink/70 transition-colors duration-(--sk-motion-fast) ease-sk-out hover:text-sk-ink " +
  "data-active:text-sk-ink data-disabled:cursor-not-allowed data-disabled:opacity-45 dark:text-sk-ink/85 " +
  "dark:hover:text-sk-ink dark:data-active:text-sk-ink focus-visible:z-10 focus-visible:outline-2 " +
  "focus-visible:outline-offset-2 focus-visible:outline-sk-ring";

// The bead under the open tab. It lives inside that tab, so it is right from the first paint, and glides
// to the next one.
const THUMB =
  "absolute inset-0 rounded-full bg-white/75 inset-ring inset-ring-white inset-shadow-[0_1px_0_0] " +
  "inset-shadow-white shadow-[0_1px_3px_0,0_4px_10px_-4px] shadow-black/25 dark:bg-white/14 " +
  "dark:inset-ring-white/20 dark:inset-shadow-white/30";

// The frosted pane around the panels, drawn like the glass card. It clips them while its height glides,
// and shows the focus ring when the open panel has keyboard focus.
const FRAME =
  "relative isolate mt-3 overflow-hidden rounded-[22px] bg-white/45 backdrop-blur-xl backdrop-saturate-150 " +
  "inset-ring inset-ring-white/70 inset-shadow-[0_1px_0_0] inset-shadow-white " +
  "shadow-[0_1px_2px_0,0_12px_32px_-16px] shadow-black/25 before:pointer-events-none before:absolute " +
  "before:inset-x-px before:top-px before:-z-10 before:h-1/2 before:rounded-t-[inherit] before:bg-linear-to-b " +
  "before:from-white/18 before:to-transparent dark:bg-black/30 dark:inset-ring-white/16 " +
  "dark:inset-shadow-white/30 dark:shadow-black/60 has-[[role=tabpanel]:focus-visible]:outline-2 " +
  "has-[[role=tabpanel]:focus-visible]:outline-offset-2 has-[[role=tabpanel]:focus-visible]:outline-sk-ring";

// The panels share one cell, so the old one fades out where the new one fades in.
const PANELS =
  "grid";

const PANEL =
  "col-start-1 row-start-1 self-start p-4 text-sm/6 text-sk-ink/80 outline-none dark:text-sk-ink/85 " +
  "transition-opacity duration-(--sk-motion-base) ease-sk-out data-ending-style:duration-(--sk-motion-base-exit) " +
  "data-starting-style:opacity-0 data-ending-style:opacity-0";

const SIZES: Record<Size, { list: string; tab: string }> = {
  sm: { list: "p-0.5", tab: "h-7 px-3 text-[13px]" },
  md: { list: "p-1", tab: "h-8 px-3.5 text-sm" },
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
