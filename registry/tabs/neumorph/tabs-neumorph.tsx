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
 * Neumorph: a groove pressed into the page, like the Neumorph segmented control, with a soft raised piece
 * that slides under the open tab. The panel is a soft raised plate under the row. Light comes from the
 * upper left, shadows are only white and black, and each part keeps every shade in one shadow list. Its
 * height glides to each tab's content.
 */
// One column up to 24rem wide, so it keeps one width whichever tab is open. The light and shade are set
// here, so the groove, the piece and the panel share them.
const ROOT =
  "grid w-full max-w-96 grid-cols-[minmax(0,24rem)] " +
  "[--nm-lit:color-mix(in_oklab,white_90%,transparent)] " +
  "[--nm-shade:color-mix(in_oklab,black_18%,transparent)] " +
  "dark:[--nm-lit:color-mix(in_oklab,white_6%,transparent)] " +
  "dark:[--nm-shade:color-mix(in_oklab,black_80%,transparent)]";

const LIST =
  "relative inline-flex max-w-full justify-self-start items-center rounded-[14px] bg-sk-surface " +
  "dark:bg-sk-raised [box-shadow:inset_2px_2px_5px_var(--nm-shade),inset_-2px_-2px_5px_var(--nm-lit)]";

const TAB =
  "relative flex cursor-pointer items-center justify-center rounded-[10px] whitespace-nowrap select-none " +
  "font-medium text-sk-muted transition-colors duration-(--sk-motion-fast) ease-sk-out hover:text-sk-ink " +
  "data-active:text-sk-ink data-disabled:cursor-not-allowed data-disabled:opacity-45 focus-visible:z-10 " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sk-ring";

// The raised piece under the open tab. A fine rim in the same shadow list holds its edge on a light page.
// It lives inside that tab, so it is right from the first paint, and glides to the next one.
const THUMB =
  "absolute inset-0 rounded-[10px] bg-sk-surface dark:bg-sk-overlay " +
  "[--nm-rim:color-mix(in_oklab,black_4%,transparent)] dark:[--nm-rim:transparent] " +
  "bg-[image:linear-gradient(145deg,color-mix(in_oklab,white_50%,transparent),color-mix(in_oklab,black_5%,transparent))] " +
  "dark:bg-[image:linear-gradient(145deg,color-mix(in_oklab,white_8%,transparent),color-mix(in_oklab,black_20%,transparent))] " +
  "[box-shadow:0_0_0_1px_var(--nm-rim),3px_3px_7px_var(--nm-shade),-2px_-2px_5px_var(--nm-lit)]";

// The raised plate around the panels, drawn like the Neumorph card. It clips them while its height
// glides, and shows the focus ring when the open panel has keyboard focus.
const FRAME =
  "relative mt-4 overflow-hidden rounded-[20px] bg-sk-surface [--nm-a:transparent] " +
  "[--nm-b:color-mix(in_oklab,black_6%,transparent)] [--nm-rim:white] " +
  "[--nm-edge:color-mix(in_oklab,black_6%,transparent)] " +
  "bg-[image:linear-gradient(145deg,var(--nm-a),var(--nm-b))] " +
  "[box-shadow:inset_1px_1px_0_var(--nm-rim),inset_-1px_-1px_0_var(--nm-edge),-5px_-5px_12px_var(--nm-lit),7px_7px_16px_var(--nm-shade)] " +
  "dark:[--nm-a:color-mix(in_oklab,white_9%,transparent)] " +
  "dark:[--nm-b:color-mix(in_oklab,black_35%,transparent)] " +
  "dark:[--nm-rim:color-mix(in_oklab,white_13%,transparent)] " +
  "dark:[--nm-edge:color-mix(in_oklab,black_70%,transparent)] " +
  "has-[[role=tabpanel]:focus-visible]:outline-2 has-[[role=tabpanel]:focus-visible]:outline-offset-2 " +
  "has-[[role=tabpanel]:focus-visible]:outline-sk-ring";

// The panels share one cell, so the old one fades out where the new one fades in.
const PANELS =
  "grid";

const PANEL =
  "col-start-1 row-start-1 self-start p-4 text-sm/6 text-sk-muted outline-none " +
  "transition-opacity duration-(--sk-motion-base) ease-sk-out data-ending-style:duration-(--sk-motion-base-exit) " +
  "data-starting-style:opacity-0 data-ending-style:opacity-0";

const SIZES: Record<Size, { list: string; tab: string }> = {
  sm: { list: "p-1", tab: "h-6 px-3 text-[13px]" },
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
