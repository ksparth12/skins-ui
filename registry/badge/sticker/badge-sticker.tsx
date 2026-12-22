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
 * Sticker: a die-cut sticker. A thick white edge wraps a face of colour, the label is bold, and a
 * small soft shadow lifts it off the page. Solid is a full colour sticker, soft a tinted one, and
 * outline a plain sticker with a keyline printed in the tone just inside its edge. The edge stays white
 * in the dark, as a real sticker would.
 *
 * It moves at the base speed. A new label cross-fades in place as the sticker glides to its new width,
 * colours glide, and the dot grows from its centre as the label slides over. Under reduced motion only
 * the fades and colours stay.
 */
const CUT = "border-2 border-white shadow-[0_1px_1px_0,0_2px_6px_-1px] shadow-black/30 dark:shadow-black/70";
const KEYLINE = CUT + " bg-sk-raised inset-ring inset-ring-current";

const TONES: Record<Variant, Record<Tone, string>> = {
  soft: {
    neutral: CUT + " bg-[color-mix(in_oklab,var(--sk-ink)_7%,var(--sk-raised))] text-sk-ink",
    accent: CUT + " bg-sk-accent-subtle text-sk-accent-subtle-fg",
    success: CUT + " bg-sk-success-soft text-sk-success",
    warning: CUT + " bg-sk-warning-soft text-sk-warning",
    danger: CUT + " bg-sk-danger-soft text-sk-danger",
    info: CUT + " bg-sk-info-soft text-sk-info",
  },
  solid: {
    neutral: CUT + " bg-sk-ink text-sk-floor",
    accent: CUT + " bg-sk-accent text-sk-accent-fg",
    success: CUT + " bg-sk-success text-sk-floor",
    warning: CUT + " bg-sk-warning text-sk-floor",
    danger: CUT + " bg-sk-danger-solid text-sk-danger-solid-fg",
    info: CUT + " bg-sk-info text-sk-floor",
  },
  outline: {
    neutral: KEYLINE + " text-sk-ink",
    accent: KEYLINE + " text-sk-link",
    success: KEYLINE + " text-sk-success",
    warning: KEYLINE + " text-sk-warning",
    danger: KEYLINE + " text-sk-danger",
    info: KEYLINE + " text-sk-info",
  },
};

// The gap after the dot or icon belongs to the mark, so it opens and closes with it.
const SIZES: Record<Size, { box: string; icon: string; gap: string }> = {
  sm: { box: "h-5 rounded-[7px] px-1.5 text-[11px]/4", icon: "size-3", gap: "me-1" },
  md: { box: "h-6 rounded-[9px] px-2 text-xs/4", icon: "size-3.5", gap: "me-1.5" },
  lg: { box: "h-7 rounded-[10px] px-2.5 text-[13px]/5", icon: "size-3.5", gap: "me-1.5" },
};

const BASE =
  "group/badge relative inline-flex max-w-full shrink-0 items-center overflow-clip font-extrabold whitespace-nowrap tabular-nums " +
  "transition-[color,background-color,box-shadow] duration-(--sk-motion-base) ease-sk-out";

// Base speed: a spring with no bounce for what arrives, a quicker eased tween for what leaves.
const GLIDE: Transition = { type: "spring", duration: 0.16, bounce: 0 };
const LEAVE: Transition = { type: "tween", duration: 0.12, ease: [0.22, 1, 0.36, 1] };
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
