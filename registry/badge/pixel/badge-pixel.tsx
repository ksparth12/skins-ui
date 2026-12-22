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
 * Pixel: a notched tag with a stepped bevel along the bottom and a label in a pixel font. The notches
 * come from four flat shadows, one per side, and a margin of the same size keeps the whole tag on the
 * 20, 24 or 28 pixel ladder. Soft and solid sit in an ink frame; outline draws the frame in the tone
 * and drops the fill. The dot is one square pixel. The font is read from --sk-skin-font and falls back
 * to monospace.
 *
 * It moves in hard steps, never a glide: a new label swaps in two steps as the tag steps to its new
 * width, colours change in two steps, and the dot pops in from its centre. Under reduced motion only
 * the swaps of colour and opacity stay.
 */
const FONT = "[--sk-skin-font:'Geist_Pixel',var(--sk-font-mono)] font-[family-name:var(--sk-skin-font)] font-normal";

const FRAME = "shadow-[0_-2px_0_0,0_2px_0_0,-2px_0_0_0,2px_0_0_0]";

// Soft is the light face of a secondary button; solid takes the deeper bevel of a primary one.
const SOFT = FRAME + " shadow-sk-ink inset-shadow-[0_-2px_0_0] inset-shadow-black/12 dark:inset-shadow-black/45";
const SOLID = FRAME + " shadow-sk-ink inset-shadow-[0_-2px_0_0] inset-shadow-black/30";
const OUTLINE = FRAME + " shadow-current";

const TONES: Record<Variant, Record<Tone, string>> = {
  soft: {
    neutral: SOFT + " bg-sk-surface text-sk-ink",
    accent: SOFT + " bg-sk-accent-subtle text-sk-accent-subtle-fg",
    success: SOFT + " bg-sk-success-soft text-sk-success",
    warning: SOFT + " bg-sk-warning-soft text-sk-warning",
    danger: SOFT + " bg-sk-danger-soft text-sk-danger",
    info: SOFT + " bg-sk-info-soft text-sk-info",
  },
  solid: {
    neutral: SOLID + " bg-sk-ink text-sk-floor",
    accent: SOLID + " bg-sk-accent text-sk-accent-fg",
    success: SOLID + " bg-sk-success text-sk-floor",
    warning: SOLID + " bg-sk-warning text-sk-floor",
    danger: SOLID + " bg-sk-danger-solid text-sk-danger-solid-fg",
    info: SOLID + " bg-sk-info text-sk-floor",
  },
  outline: {
    neutral: OUTLINE + " text-sk-ink",
    accent: OUTLINE + " text-sk-link",
    success: OUTLINE + " text-sk-success",
    warning: OUTLINE + " text-sk-warning",
    danger: OUTLINE + " text-sk-danger",
    info: OUTLINE + " text-sk-info",
  },
};

// Each face is 4 pixels shorter than the ladder; the frame and the margin make up the rest. The gap
// after the dot or icon belongs to the mark, so it opens and closes with it.
const SIZES: Record<Size, { box: string; icon: string; gap: string; dot: string }> = {
  sm: { box: "h-4 px-1 text-[11px]/4", icon: "size-3", gap: "me-1", dot: "size-1" },
  md: { box: "h-5 px-1.5 text-xs/4", icon: "size-3.5", gap: "me-1.5", dot: "size-1.5" },
  lg: { box: "h-6 px-2 text-[13px]/4", icon: "size-3.5", gap: "me-1.5", dot: "size-1.5" },
};

const BASE =
  FONT + " group/badge relative m-0.5 inline-flex max-w-[calc(100%-4px)] shrink-0 items-center overflow-clip whitespace-nowrap " +
  "tabular-nums transition-[color,background-color,box-shadow] duration-(--sk-motion-fast) ease-[steps(2)]";

// Hard steps at the base speed: four for the width, two for a swap.
const steps = (count: number) => (t: number) => Math.min(1, Math.ceil(t * count) / count);
const GLIDE: Transition = { type: "tween", duration: 0.16, ease: steps(4) };
const LEAVE: Transition = { type: "tween", duration: 0.12, ease: steps(2) };
const SHOW = { opacity: 1 };
const HIDE = { opacity: 0 };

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
      className="truncate group-data-glide/badge:text-clip"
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
            className="inline-flex shrink-0 items-center justify-end"
            variants={open}
            initial="out"
            animate="in"
            exit="out"
          >
            <motion.span
              variants={grow}
              className={join("inline-flex shrink-0", scale.gap, mark === "icon" ? join("[&>svg]:size-full", scale.icon) : join(scale.dot, "bg-current"))}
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
