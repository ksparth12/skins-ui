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
 * Chrome: a groove cut into the surface, like the Chrome segmented control, with a polished steel plate
 * that slides under the open tab. The panel is a plate of the same metal under the row: lit along its top
 * edge, with a fine dark edge and a soft shadow below. Its height glides to each tab's content.
 */
// One column up to 24rem wide, so it keeps one width whichever tab is open.
const ROOT =
  "grid w-full max-w-96 grid-cols-[minmax(0,24rem)]";

const LIST =
  "relative inline-flex max-w-full justify-self-start items-center rounded-[11px] bg-sk-surface " +
  "bg-[image:linear-gradient(180deg,color-mix(in_oklab,black_14%,transparent),color-mix(in_oklab,black_4%,transparent))] " +
  "[box-shadow:inset_0_1px_2px_color-mix(in_oklab,black_28%,transparent),0_1px_0_color-mix(in_oklab,white_80%,transparent)] " +
  "dark:bg-sk-raised " +
  "dark:[box-shadow:inset_0_1px_2px_color-mix(in_oklab,black_70%,transparent),0_1px_0_color-mix(in_oklab,white_8%,transparent)]";

// The steel stays bright in both themes, so the open tab's label is always dark on it.
const TAB =
  "relative flex cursor-pointer items-center justify-center rounded-lg whitespace-nowrap select-none " +
  "font-semibold text-sk-muted transition-colors duration-(--sk-motion-fast) ease-sk-out hover:text-sk-ink " +
  "data-active:text-black data-disabled:cursor-not-allowed data-disabled:opacity-45 focus-visible:z-10 " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sk-ring";

// The steel plate under the open tab. It lives inside that tab, so it is right from the first paint, and
// glides to the next one.
const THUMB =
  "absolute inset-0 rounded-lg " +
  "bg-[image:linear-gradient(180deg,white_8%,color-mix(in_oklab,white_95%,black)_38%,color-mix(in_oklab,white_86%,black)_62%,color-mix(in_oklab,white_93%,black)_92%)] " +
  "[box-shadow:inset_0_1px_0_white,0_0_0_1px_color-mix(in_oklab,black_22%,transparent),0_2px_4px_color-mix(in_oklab,black_25%,transparent)]";

// The metal plate around the panels. It clips them while its height glides, and shows the focus ring
// when the open panel has keyboard focus.
const FRAME =
  "relative mt-3 overflow-hidden rounded-xl bg-sk-surface " +
  "bg-[image:linear-gradient(180deg,color-mix(in_oklab,white_55%,transparent),transparent_45%,color-mix(in_oklab,black_3%,transparent))] " +
  "[box-shadow:inset_0_1px_0_color-mix(in_oklab,white_90%,transparent),0_0_0_1px_color-mix(in_oklab,black_14%,transparent),0_3px_8px_-3px_color-mix(in_oklab,black_22%,transparent)] " +
  "dark:bg-sk-raised " +
  "dark:bg-[image:linear-gradient(180deg,color-mix(in_oklab,white_6%,transparent),transparent_45%,color-mix(in_oklab,black_20%,transparent))] " +
  "dark:[box-shadow:inset_0_1px_0_color-mix(in_oklab,white_10%,transparent),0_0_0_1px_color-mix(in_oklab,black_70%,transparent),0_3px_8px_-3px_color-mix(in_oklab,black_70%,transparent)] " +
  "has-[[role=tabpanel]:focus-visible]:outline-2 has-[[role=tabpanel]:focus-visible]:outline-offset-2 " +
  "has-[[role=tabpanel]:focus-visible]:outline-sk-ring";

// The panels share one cell, so the old one fades out where the new one fades in.
const PANELS =
  "grid";

const PANEL =
  "col-start-1 row-start-1 self-start p-4 text-sm/6 text-sk-ink/80 outline-none " +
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
