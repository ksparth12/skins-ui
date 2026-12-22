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
 * Brutal: a thick ink outline and a hard shadow in ink, with initials in heavy capitals on a tint of
 * your colour. The shadow grows with the size, 3, 4 and 5 pixels at 32, 40 and 48 like the Brutal
 * button, and 6 at 64 like the Brutal card. The square shape keeps sharp corners. A photo that arrives
 * late cuts in over the initials at the fast speed; one that is already there just shows.
 */
const ROOT =
  "relative inline-flex shrink-0 items-center justify-center overflow-hidden border-2 border-sk-ink " +
  "bg-sk-hue-100 align-middle font-extrabold tracking-wide text-black uppercase select-none " +
  "shadow-[var(--brutal-offset)_var(--brutal-offset)_0_0_var(--sk-ink)] dark:bg-sk-hue-200";

const SIZES: Record<Size, { box: string; square: string; icon: string }> = {
  sm: { box: "[--brutal-offset:3px] size-8 text-[11px]", square: "rounded-none", icon: "size-4" },
  md: { box: "[--brutal-offset:4px] size-10 text-[13px]", square: "rounded-none", icon: "size-5" },
  lg: { box: "[--brutal-offset:5px] size-12 text-[15px]", square: "rounded-none", icon: "size-6" },
  xl: { box: "[--brutal-offset:6px] size-16 text-lg", square: "rounded-none", icon: "size-8" },
};

// Short and hard: the fast speed, so it reads as a cut rather than a fade.
const IMAGE = "absolute inset-0 size-full object-cover transition-opacity duration-(--sk-motion-fast) ease-sk-out";

// Only a late photo starts from here.
const ARRIVING = "opacity-0";

// A photo that takes longer than this has been waited for, so it comes in. A quicker one, often from
// the cache, is treated as there from the start and just shows.
const QUICK_MS = 100;

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

const pick = <T extends string>(value: T | undefined, allowed: readonly T[], fallback: T): T =>
  value && allowed.includes(value) ? value : fallback;

function PersonIcon({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="12" cy="8.5" r="3.75" />
      <path d="M4.75 20c.9-3.6 3.8-5.75 7.25-5.75s6.35 2.15 7.25 5.75" strokeLinecap="round" />
    </svg>
  );
}

/*
 * Base UI mounts the photo once it has loaded and drops the initials in the same moment. This decides,
 * as the photo mounts, whether it was waited for; if so it fades in, and a copy of the initials stays
 * under it until it is opaque, so the face never flashes empty.
 */
function useArrival() {
  const startedAt = useRef<number | null>(null);
  const late = useRef(false);
  const fallbackRef = useRef<HTMLSpanElement>(null);
  const [underlay, setUnderlay] = useState(false);
  return {
    fallbackRef,
    underlay,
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
        return;
      }
      startedAt.current = null;
      // The initials are still on screen at this point if they were showing while the photo loaded.
      if (status === "loaded" && late.current && fallbackRef.current) setUnderlay(true);
    },
    settle(event: TransitionEvent<HTMLImageElement>) {
      if (event.target === event.currentTarget) setUnderlay(false);
    },
  };
}

export function Avatar({ src, alt, fallback, size, shape, className, ...rest }: AvatarProps) {
  const s = SIZES[pick(size, ["sm", "md", "lg", "xl"], "md")];
  const corners = pick(shape, ["circle", "square"], "circle") === "square" ? s.square : "rounded-full";
  const initials = fallback?.trim().slice(0, 2);
  const arrival = useArrival();
  const face = initials ? <span aria-hidden="true">{initials}</span> : <PersonIcon className={s.icon} />;
  return (
    <BaseAvatar.Root {...rest} className={join(ROOT, s.box, corners, className)}>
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
    </BaseAvatar.Root>
  );
}
