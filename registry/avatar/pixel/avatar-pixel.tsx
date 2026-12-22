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
 * Pixel: drawn on a grid of 4 pixel blocks, like a portrait in an old game. An ink outline one block
 * thick, a stepped bevel along the bottom edge and initials in a pixel font on your colour. The circle
 * is a stepped circle; the square has the notched corners of the other Pixel skins. Every edge comes
 * from a clip path, so it stays sharp at any zoom. A photo that arrives late appears over the initials
 * in three hard steps, never a smooth fade; one that is already there just shows. The font is read
 * from --sk-skin-font and falls back to the monospace font.
 */
const ROOT =
  "relative inline-flex shrink-0 items-center justify-center align-middle select-none " +
  "[--sk-skin-font:'Geist_Pixel',var(--sk-font-mono)] font-[family-name:var(--sk-skin-font)] font-normal " +
  "text-sk-accent-fg";

// Each layer fills the whole box and is cut to its shape by a clip path.
const LAYER = "pointer-events-none absolute inset-0";

const IMAGE =
  "absolute inset-0 size-full object-cover transition-opacity duration-(--sk-motion-base) ease-[steps(3)]";

// Only a late photo starts from here.
const ARRIVING = "opacity-0";

// The grid is 4 pixels at every size, so 32, 40, 48 and 64 are 8, 10, 12 and 16 blocks across.
const BLOCK = 4;

const SIZES: Record<Size, { box: string; px: number; icon: string }> = {
  sm: { box: "size-8 text-[11px]", px: 32, icon: "size-4" },
  md: { box: "size-10 text-[13px]", px: 40, icon: "size-4" },
  lg: { box: "size-12 text-base", px: 48, icon: "size-6" },
  xl: { box: "size-16 text-xl", px: 64, icon: "size-8" },
};

// A photo that takes longer than this has been waited for, so it comes in. A quicker one, often from
// the cache, is treated as there from the start and just shows.
const QUICK_MS = 100;

/*
 * The shapes are worked out once per size, in whole blocks. A shape is a list of row widths, centred:
 * a stepped circle as an old game would draw one, or a square with one block notched from each corner.
 * The face is the outline eroded by one block, so the ink line is one block thick all the way round.
 */
function outlineRows(n: number, shape: Shape) {
  if (shape === "square") return Array.from({ length: n }, (_, i) => (i === 0 || i === n - 1 ? n - 2 : n));
  return Array.from({ length: n }, (_, i) => 2 * Math.round(Math.sqrt((n / 2) ** 2 - (i + 0.5 - n / 2) ** 2)));
}

function faceRows(outline: number[]) {
  return outline.map((w, i) => Math.max(0, Math.min(w - 2, outline[i - 1] ?? 0, outline[i + 1] ?? 0)));
}

type Point = [x: number, y: number];

const polygon = (points: Point[]) => `polygon(${points.map(([x, y]) => `${x * BLOCK}px ${y * BLOCK}px`).join(",")})`;

// Down the right side of every row, then back up the left.
function trace(rows: number[], n: number) {
  const right: Point[] = [];
  const left: Point[] = [];
  rows.forEach((w, i) => {
    if (w === 0) return;
    right.push([(n + w) / 2, i], [(n + w) / 2, i + 1]);
    left.push([(n - w) / 2, i], [(n - w) / 2, i + 1]);
  });
  return polygon([...right, ...left.reverse()]);
}

// The bevel: the lowest block of the face in every column, one block deep.
function bevel(rows: number[], n: number) {
  const bottoms: Point[] = [];
  for (let x = 0; x < n; x++) {
    const last = rows.findLastIndex((w) => w > 0 && (n - w) / 2 <= x && x < (n + w) / 2);
    if (last >= 0) bottoms.push([x, last + 1]);
  }
  const lower = bottoms.flatMap(([x, y]): Point[] => [[x, y], [x + 1, y]]);
  const upper = bottoms.flatMap(([x, y]): Point[] => [[x, y - 1], [x + 1, y - 1]]).reverse();
  return polygon([...lower, ...upper]);
}

function shapes(px: number, shape: Shape) {
  const n = px / BLOCK;
  const outline = outlineRows(n, shape);
  const face = faceRows(outline);
  return { outline: trace(outline, n), face: trace(face, n), bevel: bevel(face, n) };
}

const SHAPES = Object.fromEntries(
  (Object.keys(SIZES) as Size[]).map((size) => [size, { circle: shapes(SIZES[size].px, "circle"), square: shapes(SIZES[size].px, "square") }]),
) as Record<Size, Record<Shape, ReturnType<typeof shapes>>>;

const join = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

const pick = <T extends string>(value: T | undefined, allowed: readonly T[], fallback: T): T =>
  value && allowed.includes(value) ? value : fallback;

// The person icon redrawn in outline blocks on an 8 by 8 grid, to match the rest of the skin.
function PersonIcon({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 8 8" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M3 0h2v1h-2zM2 1h1v2h-1zM5 1h1v2h-1zM3 3h2v1h-2zM2 5h4v1h-4zM1 6h1v2h-1zM6 6h1v2h-1z" />
    </svg>
  );
}

/*
 * Base UI mounts the photo once it has loaded and drops the initials in the same moment. This decides,
 * as the photo mounts, whether it was waited for; if so it steps in, and a copy of the initials stays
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
  const key = pick(size, ["sm", "md", "lg", "xl"], "md");
  const s = SIZES[key];
  const clip = SHAPES[key][pick(shape, ["circle", "square"], "circle")];
  const initials = fallback?.trim().slice(0, 2);
  const arrival = useArrival();
  const face = initials ? <span aria-hidden="true">{initials}</span> : <PersonIcon className={s.icon} />;
  return (
    <BaseAvatar.Root {...rest} className={join(ROOT, s.box, className)}>
      <span aria-hidden="true" className={join(LAYER, "bg-sk-ink")} style={{ clipPath: clip.outline }} />
      <span className={join(LAYER, "inline-flex items-center justify-center bg-sk-accent")} style={{ clipPath: clip.face }}>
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
      <span aria-hidden="true" className={join(LAYER, "bg-black/30")} style={{ clipPath: clip.bevel }} />
    </BaseAvatar.Root>
  );
}
