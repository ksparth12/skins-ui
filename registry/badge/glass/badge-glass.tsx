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
 * Glass: a frosted pill that blurs what is behind it. Light falls from above: a bright rim on the top
 * edge and a soft sheen across the upper half. Tinted fills rest one step deeper than the flat ones, so
 * the label stays readable over any backdrop. In the dark the pane is smoked rather than milky.
 */
const MATERIAL =
  "backdrop-blur-md backdrop-saturate-150 inset-ring inset-shadow-[0_1px_0_0] shadow-[0_1px_2px_0] shadow-black/12 dark:shadow-black/40 " +
  "before:pointer-events-none before:absolute before:inset-x-px before:top-px before:h-1/2 before:rounded-t-[inherit] " +
  "before:bg-linear-to-b before:from-white/18 before:to-transparent";

const CLEAR = "inset-ring-white/60 inset-shadow-white/70 dark:inset-ring-white/14 dark:inset-shadow-white/25";
const TINTED = "inset-ring-white/25 inset-shadow-white/45";

const TONES: Record<Variant, Record<Tone, string>> = {
  soft: {
    neutral: MATERIAL + " " + CLEAR + " bg-white/55 text-sk-ink dark:bg-black/40",
    accent: MATERIAL + " " + CLEAR + " bg-sk-accent-subtle/88 dark:bg-sk-accent-subtle/82 text-sk-accent-subtle-fg",
    success: MATERIAL + " " + CLEAR + " bg-sk-success-soft/92 dark:bg-sk-success-soft/82 text-sk-success",
    warning: MATERIAL + " " + CLEAR + " bg-sk-warning-soft/92 dark:bg-sk-warning-soft/82 text-sk-warning",
    danger: MATERIAL + " " + CLEAR + " bg-sk-danger-soft/92 dark:bg-sk-danger-soft/82 text-sk-danger",
    info: MATERIAL + " " + CLEAR + " bg-sk-info-soft/92 dark:bg-sk-info-soft/82 text-sk-info",
  },
  solid: {
    neutral: MATERIAL + " " + TINTED + " bg-sk-ink/85 text-sk-floor",
    accent: MATERIAL + " " + TINTED + " bg-sk-accent-hover/92 text-sk-accent-fg",
    success: MATERIAL + " " + TINTED + " bg-sk-success/95 text-sk-floor",
    warning: MATERIAL + " " + TINTED + " bg-sk-warning/95 text-sk-floor",
    danger: MATERIAL + " " + TINTED + " bg-sk-danger-solid-hover/92 text-sk-danger-solid-fg",
    info: MATERIAL + " " + TINTED + " bg-sk-info/95 text-sk-floor",
  },
  // A clear pane with a rim in the tone. The pane is milky enough to hold the label over colour.
  outline: {
    neutral: MATERIAL + " bg-white/78 inset-ring-sk-border-strong inset-shadow-white/60 text-sk-ink dark:bg-black/72 dark:inset-shadow-white/20",
    accent: MATERIAL + " bg-white/78 inset-ring-sk-accent-border inset-shadow-white/60 text-sk-accent-subtle-fg dark:bg-black/72 dark:inset-shadow-white/20",
    success: MATERIAL + " bg-white/78 inset-ring-sk-success/50 inset-shadow-white/60 text-sk-success dark:bg-black/72 dark:inset-shadow-white/20",
    warning: MATERIAL + " bg-white/78 inset-ring-sk-warning/50 inset-shadow-white/60 text-sk-warning dark:bg-black/72 dark:inset-shadow-white/20",
    danger: MATERIAL + " bg-white/78 inset-ring-sk-danger/50 inset-shadow-white/60 text-sk-danger dark:bg-black/72 dark:inset-shadow-white/20",
    info: MATERIAL + " bg-white/78 inset-ring-sk-info/50 inset-shadow-white/60 text-sk-info dark:bg-black/72 dark:inset-shadow-white/20",
  },
};

const SIZES: Record<Size, { box: string; icon: string }> = {
  sm: { box: "h-5 gap-1 px-2 text-[11px]/4", icon: "size-3" },
  md: { box: "h-6 gap-1.5 px-2.5 text-xs/4", icon: "size-3.5" },
  lg: { box: "h-7 gap-1.5 px-3 text-[13px]/5", icon: "size-3.5" },
};

const BASE = "relative isolate inline-flex max-w-full shrink-0 items-center rounded-full font-semibold whitespace-nowrap tabular-nums";

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

const pick = <T extends string>(value: T | undefined, allowed: readonly T[], fallback: T): T =>
  value && allowed.includes(value) ? value : fallback;

export function Badge({ variant, tone, size, dot = false, icon, className, children, ...rest }: BadgeProps) {
  const look = TONES[pick(variant, ["soft", "solid", "outline"], "soft")][pick(tone, ["neutral", "accent", "success", "warning", "danger", "info"], "neutral")];
  const scale = SIZES[pick(size, ["sm", "md", "lg"], "md")];
  return (
    <span {...rest} className={join(BASE, look, scale.box, className)}>
      {icon ? (
        <span aria-hidden="true" className={join("relative inline-flex shrink-0 [&>svg]:size-full", scale.icon)}>
          {icon}
        </span>
      ) : (
        dot && <span aria-hidden="true" className="relative size-1.5 shrink-0 rounded-full bg-current" />
      )}
      <span className="relative truncate">{children}</span>
    </span>
  );
}
