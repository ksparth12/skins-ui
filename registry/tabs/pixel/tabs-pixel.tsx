"use client";

import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { motion, useReducedMotion, type Transition } from "motion/react";
import { useEffect, useRef, useState, type ComponentPropsWithRef, type ReactNode } from "react";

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
 * Pixel: a notched panel drawn with four flat shadows, one per side, like the Pixel switch, with the open
 * tab raised out of its top edge like a folder tab, in the same ink frame. Labels and text are set in a
 * pixel font. When the tab changes, the folder tab and the panel's height move in whole 2px pixels, so
 * they never stop between two of them, while the colours fade smoothly. Under reduced motion they jump
 * and only the colours fade. The font is read from --sk-skin-font and falls back to the monospace font.
 */
// One column up to 24rem wide, so it keeps one width whichever tab is open. The side padding keeps the
// frame inside that width.
const ROOT =
  "[--sk-skin-font:'Geist_Pixel',var(--sk-font-mono)] font-[family-name:var(--sk-skin-font)] font-normal " +
  "grid w-full max-w-96 grid-cols-[minmax(0,24rem)] px-[3px]";

// Above the panel, so the open tab can cover the panel's top edge where the two join.
const LIST =
  "relative z-10 flex max-w-full items-end gap-1 pt-[3px]";

const TAB =
  "relative z-1 flex cursor-pointer items-center justify-center whitespace-nowrap select-none text-sk-muted " +
  "transition-colors duration-(--sk-motion-fast) ease-sk-out hover:text-sk-ink data-active:text-sk-ink " +
  "data-disabled:cursor-not-allowed data-disabled:opacity-45 focus-visible:outline-2 " +
  "focus-visible:outline-offset-[5px] focus-visible:outline-sk-ring";

// The open tab: the panel's frame on its top and sides, reaching 3px down over the panel's top edge so
// the two read as one shape. Base UI places it on the open tab before the page hydrates; its place and
// width are rounded to whole 2px pixels, so every step of a move lands on one.
const THUMB =
  "absolute top-(--active-tab-top) left-[round(var(--active-tab-left),2px)] h-[calc(var(--active-tab-height)+3px)] " +
  "w-[round(var(--active-tab-width),2px)] bg-sk-surface shadow-[0_-3px_0_0,-3px_0_0_0,3px_0_0_0] shadow-sk-ink " +
  "transition-[left,width] duration-(--sk-motion-slow) motion-reduce:transition-none";

// The notched panel around the panels. It clips them while its height changes, and shows the focus ring,
// clear of the frame, when the open panel has keyboard focus.
const FRAME =
  "relative mt-[3px] overflow-hidden bg-sk-surface shadow-[0_-3px_0_0,0_3px_0_0,-3px_0_0_0,3px_0_0_0] " +
  "shadow-sk-ink inset-shadow-[0_-3px_0_0] inset-shadow-black/8 dark:inset-shadow-black/30 " +
  "has-[[role=tabpanel]:focus-visible]:outline-2 has-[[role=tabpanel]:focus-visible]:outline-offset-[5px] " +
  "has-[[role=tabpanel]:focus-visible]:outline-sk-ring";

// The panels share one cell, so the old one fades out where the new one fades in.
const PANELS =
  "grid";

const PANEL =
  "col-start-1 row-start-1 self-start p-4 text-sm/6 text-sk-ink/85 outline-none " +
  "transition-opacity duration-(--sk-motion-base) ease-sk-out data-ending-style:duration-(--sk-motion-base-exit) " +
  "data-starting-style:opacity-0 data-ending-style:opacity-0";

const SIZES: Record<Size, { list: string; tab: string }> = {
  sm: { list: "", tab: "h-8 px-3 text-[13px]" },
  md: { list: "", tab: "h-10 px-3.5 text-sm" },
};

// Whole 2px pixels: a move of d pixels takes d / 2 steps, and at least one.
const pixels = (distance: number) => Math.max(1, Math.round(Math.abs(distance) / 2));

// A place or width on the same 2px grid as the folder tab.
const grid = (value: number) => Math.round(value / 2) * 2;

// A tween that lands on whole 2px pixels of a height change.
const stepped = (distance: number): Transition => {
  const n = pixels(distance);
  return { type: "tween", duration: 0.22, ease: (t: number) => Math.floor(t * n) / n };
};

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

export function Tabs({ items = [], value, defaultValue, onValueChange, size, className, ...rest }: TabsProps) {
  const still = useReducedMotion();
  const valueOf = (item: TabItem) => item.value ?? item.label;
  const [own, setOwn] = useState(defaultValue || (items[0] && valueOf(items[0])));
  const current = value ?? own;
  const s = SIZES[size === "sm" ? "sm" : "md"];
  // The tabs are measured when the open one changes, so the folder tab moves in as many 2px steps as the
  // distance it travels, and its width changes the same way.
  const tabs = useRef(new Map<string, HTMLElement>());
  const [steps, setSteps] = useState({ left: 1, width: 1 });
  // The open panel is measured, and the box holding the panels steps to its height when the tab changes,
  // so the content below moves in whole pixels too. When text rewraps it follows at once.
  const [open, setOpen] = useState<HTMLDivElement | null>(null);
  const [box, setBox] = useState<{ height: number | "auto"; glide: Transition | null }>({ height: "auto", glide: null });
  const switched = useRef(false);
  const last = useRef<number | null>(null);
  useEffect(() => {
    if (!open) return;
    const watch = new ResizeObserver(() => {
      const height = open.offsetHeight;
      setBox({ height, glide: switched.current && last.current !== null ? stepped(height - last.current) : null });
      last.current = height;
      switched.current = false;
    });
    watch.observe(open);
    return () => watch.disconnect();
  }, [open]);
  const panels = (
    <motion.div className={PANELS} initial={false} animate={{ height: box.height }} transition={box.glide && !still ? box.glide : { duration: 0 }}>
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
        const from = current === undefined ? undefined : tabs.current.get(current);
        const to = tabs.current.get(String(next));
        if (from && to) {
          // Measured from the row's own edge, as Base UI measures the folder tab's place.
          const edge = to.parentElement?.getBoundingClientRect().left ?? 0;
          const a = from.getBoundingClientRect();
          const b = to.getBoundingClientRect();
          setSteps({ left: pixels(grid(b.left - edge) - grid(a.left - edge)), width: pixels(grid(b.width) - grid(a.width)) });
        }
        switched.current = true;
        setOwn(String(next));
        onValueChange?.(String(next));
      }}
      className={join(ROOT, className)}
    >
      <BaseTabs.List activateOnFocus className={join(LIST, s.list)}>
        <BaseTabs.Indicator renderBeforeHydration className={THUMB} style={{ transitionTimingFunction: `steps(${steps.left}), steps(${steps.width})` }} />
        {items.map((item) => (
          <BaseTabs.Tab
            key={valueOf(item)}
            value={valueOf(item)}
            ref={(node: HTMLElement | null) => {
              if (node) tabs.current.set(valueOf(item), node);
              else tabs.current.delete(valueOf(item));
            }}
            className={join(TAB, s.tab)}
          >
            {item.label}
          </BaseTabs.Tab>
        ))}
      </BaseTabs.List>
      <div className={FRAME}>{panels}</div>
    </BaseTabs.Root>
  );
}
