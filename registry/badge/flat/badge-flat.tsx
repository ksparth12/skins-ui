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
 * Flat: a small rounded label in a quiet tint, set in semibold type. Soft is the everyday look; solid
 * is for the one badge that has to stand out, and outline for long lists of them.
 */
const TONES: Record<Variant, Record<Tone, string>> = {
  soft: {
    neutral: "bg-black/6 text-sk-ink dark:bg-white/10",
    accent: "bg-sk-accent-subtle text-sk-accent-subtle-fg",
    success: "bg-sk-success-soft text-sk-success",
    warning: "bg-sk-warning-soft text-sk-warning",
    danger: "bg-sk-danger-soft text-sk-danger",
    info: "bg-sk-info-soft text-sk-info",
  },
  solid: {
    neutral: "bg-sk-ink text-sk-floor",
    accent: "bg-sk-accent text-sk-accent-fg",
    success: "bg-sk-success text-sk-floor",
    warning: "bg-sk-warning text-sk-floor",
    danger: "bg-sk-danger-solid text-sk-danger-solid-fg",
    info: "bg-sk-info text-sk-floor",
  },
  outline: {
    neutral: "inset-ring inset-ring-sk-border-strong text-sk-ink",
    accent: "inset-ring inset-ring-sk-accent-border text-sk-link",
    success: "inset-ring inset-ring-sk-success/45 text-sk-success",
    warning: "inset-ring inset-ring-sk-warning/45 text-sk-warning",
    danger: "inset-ring inset-ring-sk-danger/45 text-sk-danger",
    info: "inset-ring inset-ring-sk-info/45 text-sk-info",
  },
};

const SIZES: Record<Size, { box: string; icon: string }> = {
  sm: { box: "h-5 gap-1 rounded-[5px] px-1.5 text-[11px]/4", icon: "size-3" },
  md: { box: "h-6 gap-1.5 rounded-md px-2 text-xs/4", icon: "size-3.5" },
  lg: { box: "h-7 gap-1.5 rounded-md px-2.5 text-[13px]/5", icon: "size-3.5" },
};

const BASE = "inline-flex max-w-full shrink-0 items-center font-semibold whitespace-nowrap tabular-nums";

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
        dot && <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />
      )}
      <span className="truncate">{children}</span>
    </span>
  );
}
