"use client";

import {
  AnimatePresence,
  animate,
  motion,
  useIsPresent,
  useReducedMotion,
  type AnimationPlaybackControls,
  type Transition,
  type Variants,
} from "motion/react";
import { isValidElement, useCallback, useLayoutEffect, useRef, useState, type ComponentPropsWithRef, type ReactNode, type Ref } from "react";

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
 *
 * It moves softly, at the base speed. A new label comes into focus through the frost as the old one
 * blurs away, the pill glides to its new width, colours glide, and the dot grows from its centre as
 * the label slides over. Under reduced motion only the fades and colours stay.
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

// The gap after the dot or icon belongs to the mark, so it opens and closes with it.
const SIZES: Record<Size, { box: string; icon: string; gap: string }> = {
  sm: { box: "h-5 px-2 text-[11px]/4", icon: "size-3", gap: "me-1" },
  md: { box: "h-6 px-2.5 text-xs/4", icon: "size-3.5", gap: "me-1.5" },
  lg: { box: "h-7 px-3 text-[13px]/5", icon: "size-3.5", gap: "me-1.5" },
};

const BASE =
  "group/badge relative isolate inline-flex max-w-full shrink-0 items-center overflow-clip rounded-full font-semibold whitespace-nowrap " +
  "tabular-nums transition-[color,background-color,box-shadow] duration-(--sk-motion-base) ease-sk-out";

// Base speed: a spring with no bounce for what arrives, a quicker eased tween for what leaves.
const GLIDE: Transition = { type: "spring", duration: 0.16, bounce: 0 };
const LEAVE: Transition = { type: "tween", duration: 0.12, ease: [0.22, 1, 0.36, 1] };
// A settled label drops the filter, so its text renders as crisply as any other.
const SHOW = { opacity: 1, filter: "blur(0px)", transitionEnd: { filter: "none" } };
const HIDE = { opacity: 0, filter: "blur(1.5px)" };

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

const pick = <T extends string>(value: T | undefined, allowed: readonly T[], fallback: T): T =>
  value && allowed.includes(value) ? value : fallback;

// The words a label reads, so a new label can be told apart from a render with the same one.
const words = (node: ReactNode): string =>
  typeof node === "string" || typeof node === "number"
    ? String(node)
    : Array.isArray(node)
      ? node.map(words).join("")
      : isValidElement<{ children?: ReactNode }>(node)
        ? words(node.props.children)
        : "";

// Typing adds or removes letters in one place: that is the same label being edited, so it only
// glides the width. A new status, or a count that changes a digit, is a new label and cross-fades.
const edited = (from: string, to: string) => {
  const [short, long] = from.length < to.length ? [from, to] : [to, from];
  let head = 0;
  while (head < short.length && short[head] === long[head]) head++;
  let tail = 0;
  while (tail < short.length - head && short[short.length - 1 - tail] === long[long.length - 1 - tail]) tail++;
  return head + tail === short.length && !/\d/.test(long.slice(head, long.length - tail));
};

// Widths are read in CSS pixels, so a badge inside a scaled or zoomed parent still measures true.
const widthOf = (el: HTMLElement) => parseFloat(getComputedStyle(el).width) || 0;

/**
 * Glides the badge from its old width to its new one when the label changes. The new width is
 * measured with the new label in place, then the badge is held at the old width and let go.
 */
function useGlide(text: string, still: boolean | null) {
  const box = useRef<HTMLSpanElement | null>(null);
  const width = useRef(0);
  const run = useRef<AnimationPlaybackControls | null>(null);
  const seen = useRef(text);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    width.current = widthOf(el);
    const watch = new ResizeObserver(() => {
      if (!run.current) width.current = widthOf(el);
    });
    watch.observe(el);
    return () => {
      watch.disconnect();
      run.current?.stop();
    };
  }, []);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el || seen.current === text) return;
    seen.current = text;
    const moving = run.current !== null;
    const from = moving ? widthOf(el) : width.current;
    el.style.width = "";
    const to = widthOf(el);
    if (still || !from || Math.abs(to - from) < 0.5) {
      run.current?.stop();
      run.current = null;
      el.style.width = "";
      delete el.dataset.glide;
      width.current = to;
      return;
    }
    el.style.width = `${from}px`;
    el.dataset.glide = "";
    // Mid glide, the spring takes over from where it is, so typing keeps one smooth movement.
    const next = animate(el, { width: moving ? to : [from, to] }, GLIDE);
    run.current = next;
    next.then(() => {
      if (run.current !== next) return;
      run.current = null;
      el.style.width = "";
      delete el.dataset.glide;
      width.current = widthOf(el);
    });
  }, [text, still]);
  return box;
}

// A label on its way out is hidden from screen readers, so only the new one is read.
function Label({ children, ref }: { children: ReactNode; ref?: Ref<HTMLSpanElement> }) {
  const present = useIsPresent();
  return (
    <motion.span
      ref={ref}
      aria-hidden={present ? undefined : true}
      className="relative truncate group-data-glide/badge:text-clip"
      initial={HIDE}
      animate={{ ...SHOW, transition: GLIDE }}
      exit={{ ...HIDE, transition: LEAVE }}
    >
      {children}
    </motion.span>
  );
}

export function Badge({ variant, tone, size, dot = false, icon, className, children, ref, ...rest }: BadgeProps) {
  const look = TONES[pick(variant, ["soft", "solid", "outline"], "soft")][pick(tone, ["neutral", "accent", "success", "warning", "danger", "info"], "neutral")];
  const scale = SIZES[pick(size, ["sm", "md", "lg"], "md")];
  const still = useReducedMotion();
  const text = words(children);
  const [label, setLabel] = useState({ text, turn: 0 });
  if (label.text !== text) setLabel({ text, turn: edited(label.text, text) ? label.turn : label.turn + 1 });
  const box = useGlide(text, still);
  const own = useCallback(
    (node: HTMLSpanElement | null) => {
      box.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [box, ref],
  );
  const mark = icon ? "icon" : dot ? "dot" : null;
  // The mark opens its own width as it grows from its centre, which slides the label over. It sits at
  // the end of the space it opens, so while that space is still narrow it never covers the label.
  const open: Variants = still
    ? { out: { width: 0, transition: { duration: 0 } }, in: { width: "auto", transition: { duration: 0 } } }
    : { out: { width: 0, transition: LEAVE }, in: { width: "auto", transition: GLIDE } };
  const grow: Variants = {
    out: { opacity: 0, scale: still ? 1 : 0, transition: LEAVE },
    in: { opacity: 1, scale: 1, transition: GLIDE },
  };
  return (
    <span {...rest} ref={own} className={join(BASE, look, scale.box, className)}>
      <AnimatePresence initial={false}>
        {mark && (
          <motion.span
            key={mark}
            aria-hidden="true"
            className="relative inline-flex shrink-0 items-center justify-end"
            variants={open}
            initial="out"
            animate="in"
            exit="out"
          >
            <motion.span
              variants={grow}
              className={join("inline-flex shrink-0", scale.gap, mark === "icon" ? join("[&>svg]:size-full", scale.icon) : "size-1.5 rounded-full bg-current")}
            >
              {mark === "icon" && icon}
            </motion.span>
          </motion.span>
        )}
      </AnimatePresence>
      <AnimatePresence initial={false} mode="popLayout">
        <Label key={label.turn}>{children}</Label>
      </AnimatePresence>
    </span>
  );
}
