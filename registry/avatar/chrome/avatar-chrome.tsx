"use client";

import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import { useRef, useState, type ComponentPropsWithRef, type TransitionEvent } from "react";

type Size = "sm" | "md" | "lg" | "xl";
type Shape = "circle" | "square";

export type AvatarProps = Omit<ComponentPropsWithRef<typeof BaseAvatar.Root>, "children" | "className"> & {
  /** The picture. Clear it to see the initials. */
  src?: string;
  /**
   * Who or what it shows, read out in place of the picture and the initials. Pass an empty string only
   * when a name next to it already says.
   */
  alt: string;
  /** One or two initials, shown while the picture loads or when it fails. Without them, a plain person icon shows. */
  fallback?: string;
  /** 32, 40, 48 or 64 pixels across. The first three match the heights of buttons and fields. */
  size?: Size;
  /** Circle for people, square with soft corners for teams and projects. */
  shape?: Shape;
  className?: string;
};

/*
 * Chrome: the photo set in a bezel of polished metal, silver in light mode and gunmetal in dark mode,
 * like the Chrome card. Light falls from the top: the bezel is turned like the Chrome switch knob, with
 * a bright bevel along its top, a machined edge outside and a neutral drop. The photo sits in a recess
 * shaded at its top edge. Without a photo the face is a plate of the same metal with the initials
 * struck into it. A photo that arrives late fades in over the initials, and a soft sheen passes over the
 * metal and the new photo once, left to right; one that is already there just shows. Reduced motion
 * keeps the fade and leaves out the sheen.
 */
const ROOT =
  "relative isolate inline-flex shrink-0 overflow-hidden align-middle select-none " +
  // The bezel: one turned piece of metal, bright at the top and the foot, shaded just under the middle.
  "bg-sk-surface bg-[image:linear-gradient(180deg,var(--chrome-top),var(--chrome-mid)_45%,var(--chrome-low)_55%,var(--chrome-lift))] " +
  // Bevel, machined edge and drop, all neutral.
  "[box-shadow:inset_0_1px_0_var(--chrome-bevel),0_0_0_1px_var(--chrome-edge),0_1px_2px_var(--chrome-drop),0_6px_12px_-6px_var(--chrome-drop)] " +
  // Silver.
  "[--chrome-top:white] [--chrome-mid:color-mix(in_oklab,black_14%,white)] [--chrome-low:color-mix(in_oklab,black_28%,white)] " +
  "[--chrome-lift:white] [--chrome-bevel:white] [--chrome-edge:color-mix(in_oklab,black_22%,transparent)] " +
  "[--chrome-drop:color-mix(in_oklab,black_22%,transparent)] [--chrome-sheen:color-mix(in_oklab,white_70%,transparent)] " +
  // Gunmetal.
  "dark:bg-sk-raised " +
  "dark:[--chrome-top:color-mix(in_oklab,white_16%,transparent)] dark:[--chrome-mid:color-mix(in_oklab,white_6%,transparent)] " +
  "dark:[--chrome-low:color-mix(in_oklab,black_30%,transparent)] dark:[--chrome-lift:color-mix(in_oklab,white_7%,transparent)] " +
  "dark:[--chrome-bevel:color-mix(in_oklab,white_20%,transparent)] dark:[--chrome-edge:color-mix(in_oklab,black_80%,transparent)] " +
  "dark:[--chrome-drop:color-mix(in_oklab,black_70%,transparent)] dark:[--chrome-sheen:color-mix(in_oklab,white_9%,transparent)]";

// The face inside the bezel: a recess shaded at its top edge, holding the photo or a plate of metal.
const FACE =
  "absolute z-[1] inline-flex items-center justify-center overflow-hidden bg-sk-surface " +
  "bg-[image:linear-gradient(180deg,transparent,color-mix(in_oklab,black_3%,transparent)_42%,color-mix(in_oklab,black_8%,transparent)_62%,color-mix(in_oklab,black_2%,transparent))] " +
  "font-semibold text-sk-ink/70 dark:bg-sk-raised " +
  "dark:bg-[image:linear-gradient(180deg,color-mix(in_oklab,white_11%,transparent),color-mix(in_oklab,white_4%,transparent)_42%,color-mix(in_oklab,black_22%,transparent)_62%,color-mix(in_oklab,white_5%,transparent))] " +
  // Struck into the metal: a light edge under the letters in light mode, a dark one above them in dark mode.
  "text-shadow-[0_1px_0] text-shadow-white/90 dark:text-shadow-[0_-1px_0] dark:text-shadow-black/60 " +
  "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] " +
  "after:[box-shadow:inset_0_1px_2px_color-mix(in_oklab,black_22%,transparent),inset_0_-1px_0_color-mix(in_oklab,black_14%,transparent)] " +
  "dark:after:[box-shadow:inset_0_1px_2px_color-mix(in_oklab,black_60%,transparent),inset_0_-1px_0_color-mix(in_oklab,black_50%,transparent)]";

const IMAGE = "absolute inset-0 size-full object-cover transition-opacity duration-(--sk-motion-base) ease-sk-out";

// Only a late photo starts from here.
const ARRIVING = "opacity-0";

// The sheen that passes once when the photo arrives, slower than any interface motion on purpose, like
// the Chrome card, and over the photo as the card's passes over its picture. It starts out of sight on the
// left and is removed once it has crossed. Reduced motion hides it while it crosses, so it still ends.
const SHEEN =
  "pointer-events-none absolute inset-y-0 -left-1/2 z-[2] w-1/3 -skew-x-12 bg-linear-to-r from-transparent " +
  "via-(--chrome-sheen) to-transparent translate-x-[450%] transition-transform " +
  "duration-[calc(var(--sk-motion-slow)*3)] ease-sk-out starting:translate-x-0 motion-reduce:opacity-0";

// The bezel is a little wider on larger sizes; the face's corners stay concentric with it.
const SIZES: Record<Size, { box: string; face: string; square: string; icon: string }> = {
  sm: { box: "size-8 text-xs", face: "inset-0.5", square: "rounded-lg", icon: "size-4" },
  md: { box: "size-10 text-sm", face: "inset-[3px]", square: "rounded-xl", icon: "size-5" },
  lg: { box: "size-12 text-base", face: "inset-[3px]", square: "rounded-[14px]", icon: "size-6" },
  xl: { box: "size-16 text-xl", face: "inset-1", square: "rounded-2xl", icon: "size-8" },
};

const FACE_SQUARE: Record<Size, string> = {
  sm: "rounded-md",
  md: "rounded-[9px]",
  lg: "rounded-[11px]",
  xl: "rounded-xl",
};

// A photo that takes longer than this has been waited for, so it comes in. A quicker one, often from
// the cache, is treated as there from the start and just shows.
const QUICK_MS = 100;

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

const pick = <T extends string>(value: T | undefined, allowed: readonly T[], fallback: T): T =>
  value && allowed.includes(value) ? value : fallback;

function PersonIcon({ className }: { className: string }) {
  return (
    <svg
      className={join(className, "drop-shadow-[0_1px_0] drop-shadow-white/90 dark:drop-shadow-[0_-1px_0] dark:drop-shadow-black/60")}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <circle cx="12" cy="8.5" r="3.75" />
      <path d="M4.75 20c.9-3.6 3.8-5.75 7.25-5.75s6.35 2.15 7.25 5.75" strokeLinecap="round" />
    </svg>
  );
}

/*
 * Base UI mounts the photo once it has loaded and drops the initials in the same moment. This decides,
 * as the photo mounts, whether it was waited for; if so it fades in, a copy of the initials stays under
 * it until it is opaque, so the face never flashes empty, and the sheen passes once.
 */
function useArrival() {
  const startedAt = useRef<number | null>(null);
  const late = useRef(false);
  const fallbackRef = useRef<HTMLSpanElement>(null);
  const [underlay, setUnderlay] = useState(false);
  const [sheen, setSheen] = useState(false);
  return {
    fallbackRef,
    underlay,
    sheen,
    // Read while the photo mounts. The first look decides, so a second render of the same frame agrees.
    isLate(starting: boolean) {
      if (starting && startedAt.current !== null) {
        late.current = performance.now() - startedAt.current > QUICK_MS;
        startedAt.current = null;
      }
      return starting && late.current;
    },
    onLoadingStatusChange(status: string) {
      if (status === "loading") {
        startedAt.current = performance.now();
        late.current = false;
        setUnderlay(false);
        setSheen(false);
        return;
      }
      startedAt.current = null;
      if (status === "loaded" && late.current) {
        // The initials are still on screen at this point if they were showing while the photo loaded.
        if (fallbackRef.current) setUnderlay(true);
        setSheen(true);
      }
    },
    settle(event: TransitionEvent<HTMLImageElement>) {
      if (event.target === event.currentTarget) setUnderlay(false);
    },
    settleSheen(event: TransitionEvent<HTMLSpanElement>) {
      if (event.target === event.currentTarget) setSheen(false);
    },
  };
}

export function Avatar({ src, alt, fallback, size, shape, className, ...rest }: AvatarProps) {
  const key = pick(size, ["sm", "md", "lg", "xl"], "md");
  const s = SIZES[key];
  const square = pick(shape, ["circle", "square"], "circle") === "square";
  const initials = fallback?.trim().slice(0, 2);
  const arrival = useArrival();
  const face = initials ? <span aria-hidden="true">{initials}</span> : <PersonIcon className={s.icon} />;
  return (
    <BaseAvatar.Root {...rest} className={join(ROOT, s.box, square ? s.square : "rounded-full", className)}>
      {arrival.sheen && (
        <span aria-hidden="true" className={SHEEN} onTransitionEnd={arrival.settleSheen} onTransitionCancel={arrival.settleSheen} />
      )}
      <span className={join(FACE, s.face, square ? FACE_SQUARE[key] : "rounded-full")}>
        {arrival.underlay && (
          <span aria-hidden="true" className="absolute inset-0 inline-flex items-center justify-center">
            {face}
          </span>
        )}
        {src && (
          <BaseAvatar.Image
            src={src}
            alt={alt}
            onLoadingStatusChange={arrival.onLoadingStatusChange}
            onTransitionEnd={arrival.settle}
            onTransitionCancel={arrival.settle}
            className={(state) => join(IMAGE, arrival.isLate(state.transitionStatus === "starting") && ARRIVING)}
          />
        )}
        {/* While a picture loads, the initials wait a moment so a quick load never flashes them. */}
        <BaseAvatar.Fallback ref={arrival.fallbackRef} delay={src ? 600 : 0} className="inline-flex size-full items-center justify-center">
          {face}
          {alt && <span className="sr-only">{alt}</span>}
        </BaseAvatar.Fallback>
      </span>
    </BaseAvatar.Root>
  );
}
