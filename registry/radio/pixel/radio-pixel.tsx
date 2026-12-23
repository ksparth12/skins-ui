"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { useId, type ComponentPropsWithRef } from "react";

type Size = "sm" | "md";
type Orientation = "vertical" | "horizontal";

export type RadioGroupProps = Omit<
  ComponentPropsWithRef<typeof BaseRadioGroup>,
  "className" | "value" | "defaultValue" | "onValueChange" | "children"
> & {
  /** The choices, in order. Two to six work best. */
  options?: string[];
  /** The visible name of the group. Without one, pass aria-label. */
  label?: string;
  /** The picked choice, when you control it. Pair it with onValueChange. */
  value?: string;
  /** The choice picked when it first renders. None if you leave it out. */
  defaultValue?: string;
  /** Called with the new choice whenever it changes. */
  onValueChange?: (value: string) => void;
  /** A column of choices, or a row that wraps. */
  orientation?: Orientation;
  /** Dims every choice and blocks interaction. */
  disabled?: boolean;
  /** Small or medium. The labels grow with it. */
  size?: Size;
  className?: string;
};

/*
 * Pixel: round buttons drawn in whole pixels, like a radio in an old game's menu, with labels in a pixel
 * font. Each is a stepped ring in the ink of the Pixel switch's frame. The picked one fills with your
 * colour, with a stepped bevel along its bottom, around a square-cut dot that blinks in over three hard
 * steps. Nothing grows, so the pixels stay whole, and the circle holds still when pressed. The font is
 * read from --sk-skin-font and falls back to the monospace font.
 */
const FONT = "[--sk-skin-font:'Geist_Pixel',var(--sk-font-mono)] font-[family-name:var(--sk-skin-font)] font-normal";

const GROUP_LABEL =
  FONT + " text-sm text-sk-ink group-data-disabled/radio:opacity-45";

const ITEM =
  FONT + " inline-flex cursor-pointer items-start gap-3 text-sk-ink select-none " +
  "has-data-disabled:cursor-not-allowed has-data-disabled:opacity-45";

// The button. Its ::after reaches past the edges so the target is at least 40px on touch screens.
const CIRCLE =
  "group/dot relative grid shrink-0 cursor-pointer place-items-center data-disabled:cursor-not-allowed " +
  "after:absolute after:-inset-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sk-ring";

// The ring and the fill inside it change colour in hard steps, like the Pixel switch.
const STEP = "transition-[fill] duration-(--sk-motion-base) ease-[steps(3)]";
const RING = "fill-sk-ink";
const FILL =
  STEP + " fill-sk-well group-hover/dot:group-not-data-disabled/dot:fill-sk-hue-100 " +
  "dark:group-hover/dot:group-not-data-disabled/dot:fill-sk-hue-900 group-data-checked/dot:fill-sk-indicator " +
  "group-hover/dot:group-data-checked/dot:fill-sk-indicator";
// A shade along the top inside an empty button, which turns into a bevel along the bottom once picked.
const TOP = STEP + " fill-black/12 dark:fill-black/40 group-data-checked/dot:fill-transparent";
const BOTTOM = STEP + " fill-transparent group-data-checked/dot:fill-black/30";

// The dot. Kept mounted, so the button never changes its content; it blinks in three steps.
const DOT =
  "col-start-1 row-start-1 fill-sk-indicator-fg transition-opacity duration-(--sk-motion-base) ease-[steps(3)] " +
  "data-unchecked:opacity-0 data-unchecked:duration-(--sk-motion-fast-exit)";

// Each size is drawn on its own grid of 2px pixels: 8 by 8 for small and 10 by 10 for medium.
const SHAPES = {
  sm: {
    grid: 8,
    ring: "M2 0h4v1H2zM1 1h1v1H1zM6 1h1v1H6zM0 2h1v4H0zM7 2h1v4H7zM1 6h1v1H1zM6 6h1v1H6zM2 7h4v1H2z",
    fill: "M2 1h4v1H2zM1 2h6v4H1zM2 6h4v1H2z",
    top: "M2 1h4v1H2z",
    bottom: "M2 6h4v1H2z",
    dot: "M3 2h2v4H3zM2 3h4v2H2z",
  },
  md: {
    grid: 10,
    ring: "M3 0h4v1H3zM1 1h2v1H1zM7 1h2v1H7zM1 2h1v1H1zM8 2h1v1H8zM0 3h1v4H0zM9 3h1v4H9zM1 7h1v1H1zM8 7h1v1H8zM1 8h2v1H1zM7 8h2v1H7zM3 9h4v1H3z",
    fill: "M3 1h4v1H3zM2 2h6v1H2zM1 3h8v4H1zM2 7h6v1H2zM3 8h4v1H3z",
    top: "M3 1h4v1H3z",
    bottom: "M3 8h4v1H3z",
    dot: "M4 3h2v4H4zM3 4h4v2H3z",
  },
} as const;

const SIZES: Record<Size, { circle: string; text: string; gap: string }> = {
  sm: { circle: "mt-0.5 size-4", text: "text-[13px]/5", gap: "gap-y-3" },
  md: { circle: "mt-0.5 size-5", text: "text-sm/6", gap: "gap-y-3.5" },
};

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

export function RadioGroup({
  options = [],
  label,
  value,
  defaultValue,
  onValueChange,
  orientation,
  disabled = false,
  size,
  className,
  ...rest
}: RadioGroupProps) {
  const labelId = useId();
  const s = SIZES[size === "sm" ? "sm" : "md"];
  const p = SHAPES[size === "sm" ? "sm" : "md"];
  const row = orientation === "horizontal";
  return (
    <BaseRadioGroup
      aria-labelledby={label ? labelId : undefined}
      {...rest}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next) => onValueChange?.(next as string)}
      disabled={disabled}
      aria-orientation={row ? "horizontal" : "vertical"}
      className={join("group/radio grid gap-3", s.text, className)}
    >
      {label && (
        <div id={labelId} className={GROUP_LABEL}>
          {label}
        </div>
      )}
      <div className={join("flex", row ? "flex-row flex-wrap gap-x-6" : "flex-col", s.gap)}>
        {options.map((option) => (
          <label key={option} className={ITEM}>
            <Radio.Root value={option} className={join(CIRCLE, s.circle)}>
              <svg viewBox={`0 0 ${p.grid} ${p.grid}`} aria-hidden="true" shapeRendering="crispEdges" className="col-start-1 row-start-1 size-full">
                <path d={p.fill} className={FILL} />
                <path d={p.top} className={TOP} />
                <path d={p.bottom} className={BOTTOM} />
                <path d={p.ring} className={RING} />
              </svg>
              <Radio.Indicator keepMounted render={<svg viewBox={`0 0 ${p.grid} ${p.grid}`} aria-hidden="true" shapeRendering="crispEdges" />} className={join(DOT, "size-full")}>
                <path d={p.dot} />
              </Radio.Indicator>
            </Radio.Root>
            {option}
          </label>
        ))}
      </div>
    </BaseRadioGroup>
  );
}
