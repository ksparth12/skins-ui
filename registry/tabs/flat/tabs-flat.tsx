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
 * Flat: muted labels on a hairline, and a thin bar in your colour that glides under the open tab. The
 * panel is plain text under the row. It cross-fades when the tab changes, and the space it takes glides
 * to the new height.
 */
// One column up to 24rem wide, so it keeps one width whichever tab is open.
const ROOT =
  "grid w-full max-w-96 grid-cols-[minmax(0,24rem)]";

const LIST =
  "relative flex items-end gap-1 shadow-[inset_0_-1px_0_0_var(--sk-border)]";

const TAB =
  "relative flex cursor-pointer items-center justify-center rounded-md whitespace-nowrap select-none " +
  "font-medium text-sk-muted transition-colors duration-(--sk-motion-fast) ease-sk-out hover:text-sk-ink " +
  "data-active:text-sk-ink data-disabled:cursor-not-allowed data-disabled:opacity-45 focus-visible:outline-2 " +
  "focus-visible:outline-offset-2 focus-visible:outline-sk-ring";

// The bar under the open tab. It lives inside that tab, so it is right from the first paint, and glides
// to the next one.
const THUMB =
  "absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-sk-indicator";

// The panels share one cell, so the old one fades out where the new one fades in.
const PANELS =
  "mt-4 grid";

const PANEL =
  "col-start-1 row-start-1 self-start rounded-md text-sm/6 text-sk-muted " +
  "transition-opacity duration-(--sk-motion-base) ease-sk-out data-ending-style:duration-(--sk-motion-base-exit) " +
  "data-starting-style:opacity-0 data-ending-style:opacity-0 focus-visible:outline-2 " +
  "focus-visible:outline-offset-2 focus-visible:outline-sk-ring";

const SIZES: Record<Size, { list: string; tab: string }> = {
  sm: { list: "", tab: "h-8 px-2.5 text-[13px]" },
  md: { list: "", tab: "h-10 px-3 text-sm" },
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
      {panels}
    </BaseTabs.Root>
  );
}
