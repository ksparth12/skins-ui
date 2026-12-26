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
 * Clay: a soft hollow in a tint of your colour, like the clay switch track, with a puffy white bead that
 * slides under the open tab. The panel is a puffy sheet of the same clay under the row, lit by a broad
 * highlight along its top. Its height glides to each tab's content.
 */
// One column up to 24rem wide, so it keeps one width whichever tab is open.
const ROOT =
  "grid w-full max-w-96 grid-cols-[minmax(0,24rem)]";

const LIST =
  "relative inline-flex max-w-full justify-self-start items-center rounded-2xl bg-sk-hue-100 " +
  "inset-shadow-[0_2px_5px_0] inset-shadow-black/15 dark:bg-sk-hue-950 dark:inset-shadow-black/50";

// The bead stays pale in both themes, so the open tab's label is always dark on it.
const TAB =
  "relative flex cursor-pointer items-center justify-center rounded-xl whitespace-nowrap select-none " +
  "font-bold text-sk-ink/70 transition-colors duration-(--sk-motion-fast) ease-sk-out hover:text-sk-ink " +
  "data-active:text-sk-hue-950 data-disabled:cursor-not-allowed data-disabled:opacity-45 dark:text-sk-muted " +
  "dark:hover:text-sk-ink dark:data-active:text-sk-hue-950 focus-visible:z-10 focus-visible:outline-2 " +
  "focus-visible:outline-offset-2 focus-visible:outline-sk-ring";

// The puffy bead under the open tab. It lives inside that tab, so it is right from the first paint, and
// glides to the next one.
const THUMB =
  "absolute inset-0 rounded-xl bg-white inset-shadow-[0_-2px_4px_0] inset-shadow-black/12 " +
  "shadow-[0_3px_6px_-1px] shadow-black/30 before:absolute before:inset-0 before:rounded-[inherit] " +
  "before:bg-radial-[ellipse_at_30%_20%] before:from-white before:to-transparent before:to-60% " +
  "dark:bg-sk-hue-50 dark:shadow-black/60";

// The clay sheet around the panels, drawn like the clay card. It clips them while its height glides, and
// shows the focus ring when the open panel has keyboard focus.
const FRAME =
  "relative isolate mt-3 overflow-hidden rounded-[20px] bg-sk-hue-100 inset-shadow-[0_-6px_12px_0] " +
  "inset-shadow-black/10 shadow-[0_2px_4px_0,0_14px_28px_-12px] shadow-black/22 before:pointer-events-none " +
  "before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-radial-[ellipse_at_25%_0%] " +
  "before:from-white/80 before:to-transparent before:to-55% dark:bg-sk-hue-950 dark:inset-shadow-black/40 " +
  "dark:shadow-black/70 dark:before:from-white/10 has-[[role=tabpanel]:focus-visible]:outline-2 " +
  "has-[[role=tabpanel]:focus-visible]:outline-offset-2 has-[[role=tabpanel]:focus-visible]:outline-sk-ring";

// The panels share one cell, so the old one fades out where the new one fades in.
const PANELS =
  "grid";

const PANEL =
  "col-start-1 row-start-1 self-start px-5 py-4 text-sm/6 text-sk-ink/80 outline-none dark:text-sk-ink/85 " +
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
