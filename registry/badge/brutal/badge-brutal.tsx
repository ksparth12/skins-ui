import type { ComponentPropsWithRef, ReactNode } from "react";

type Variant = "soft" | "solid" | "outline";
type Tone = "neutral" | "accent" | "success" | "warning" | "danger" | "info";
type Size = "sm" | "md" | "lg";

export type BadgeProps = ComponentPropsWithRef<"span"> & {
  /** Soft is a tinted fill, solid a full one, outline an edge with no fill. */
  variant?: Variant;
  /** Accent follows your colour. The status tones never change with it. */
  tone?: Tone;
  /** 20, 24 or 28 pixels tall. */
  size?: Size;
  /** A small dot before the label, in the colour of the tone. */
  dot?: boolean;
  /** An icon before the label. Takes the place of the dot. */
  icon?: ReactNode;
};

/*
 * Brutal: a square tag in a thick ink outline with a small hard shadow in ink, and a bold label in
 * spaced out capitals. Outline drops the fill and the shadow and draws the edge in the tone itself.
 */
const BLOCK = "border-2 border-sk-ink shadow-[var(--brutal-offset)_var(--brutal-offset)_0_0_var(--sk-ink)]";

const TONES: Record<Variant, Record<Tone, string>> = {
  soft: {
    neutral: BLOCK + " bg-sk-surface text-sk-ink",
    accent: BLOCK + " bg-sk-hue-100 text-black dark:bg-sk-hue-200",
    success: BLOCK + " bg-sk-success-soft text-sk-success",
    warning: BLOCK + " bg-sk-warning-soft text-sk-warning",
    danger: BLOCK + " bg-sk-danger-soft text-sk-danger",
    info: BLOCK + " bg-sk-info-soft text-sk-info",
  },
  solid: {
    neutral: BLOCK + " bg-sk-ink text-sk-floor",
    accent: BLOCK + " bg-sk-accent text-sk-accent-fg",
    success: BLOCK + " bg-sk-success text-sk-floor",
    warning: BLOCK + " bg-sk-warning text-sk-floor",
    danger: BLOCK + " bg-sk-danger-solid text-sk-danger-solid-fg",
    info: BLOCK + " bg-sk-info text-sk-floor",
  },
  outline: {
    neutral: "border-2 border-current text-sk-ink",
    accent: "border-2 border-current text-sk-link",
    success: "border-2 border-current text-sk-success",
    warning: "border-2 border-current text-sk-warning",
    danger: "border-2 border-current text-sk-danger",
    info: "border-2 border-current text-sk-info",
  },
};

const SIZES: Record<Size, { box: string; icon: string }> = {
  sm: { box: "[--brutal-offset:2px] h-5 gap-1 px-1.5 text-[10px]/3", icon: "size-3" },
  md: { box: "[--brutal-offset:2px] h-6 gap-1.5 px-2 text-[11px]/4", icon: "size-3.5" },
  lg: { box: "[--brutal-offset:3px] h-7 gap-1.5 px-2.5 text-xs/4", icon: "size-3.5" },
};

const BASE = "inline-flex max-w-full shrink-0 items-center font-extrabold tracking-[0.08em] whitespace-nowrap uppercase tabular-nums";

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

const pick = <T extends string>(value: T | undefined, allowed: readonly T[], fallback: T): T =>
  value && allowed.includes(value) ? value : fallback;

export function Badge({ variant, tone, size, dot = false, icon, className, children, ...rest }: BadgeProps) {
  const look = TONES[pick(variant, ["soft", "solid", "outline"], "soft")][pick(tone, ["neutral", "accent", "success", "warning", "danger", "info"], "neutral")];
  const scale = SIZES[pick(size, ["sm", "md", "lg"], "md")];
  return (
    <span {...rest} className={join(BASE, look, scale.box, className)}>
      {icon ? (
        <span aria-hidden="true" className={join("inline-flex shrink-0 [&>svg]:size-full", scale.icon)}>
          {icon}
        </span>
      ) : (
        dot && <span aria-hidden="true" className="size-1.5 shrink-0 bg-current" />
      )}
      <span className="truncate">{children}</span>
    </span>
  );
}
