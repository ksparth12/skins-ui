/**
 * A skin drawn live at the size of a small tile, for pages that show many components at once.
 * Its code is fetched as the tile comes near the screen, so a page of them opens light.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Folds } from "~/components/folds";
import { DemoTrigger } from "~/components/playground";
import { SkinPreview } from "~/components/skin-preview";
import { loadSkinPage } from "~/demos";
import layers from "~/lib/layers.json";
import { findEntry, type ComponentSpec, type Entry, type Skin } from "~/lib/registry";

interface Size {
  /** The width and height a component is laid out at before it is scaled to the tile. */
  width: number;
  height: number;
  /** The most it may grow, so small things are easy to see without looking oversized. */
  grow?: number;
  /** Takes the full width, instead of its own. */
  wide?: boolean;
}

const SIZES: Record<string, Size> = {
  accordion: { width: 356, height: 252, wide: true },
  avatar: { width: 64, height: 64, grow: 1.35 },
  badge: { width: 87, height: 24, grow: 1.6 },
  button: { width: 126, height: 40, grow: 1.25 },
  card: { width: 352, height: 384, wide: true },
  checkbox: { width: 193, height: 24, grow: 1.2 },
  counter: { width: 250, height: 67, grow: 1.15 },
  "dropdown-menu": { width: 188, height: 340 },
  frame: { width: 320, height: 277 },
  input: { width: 288, height: 92, wide: true },
  loader: { width: 40, height: 40, grow: 1.7 },
  modal: { width: 448, height: 202, wide: true },
  popover: { width: 288, height: 216 },
  progress: { width: 288, height: 56, wide: true },
  radio: { width: 105, height: 132 },
  segmented: { width: 288, height: 40 },
  select: { width: 288, height: 66, wide: true },
  skeleton: { width: 288, height: 64, wide: true },
  slider: { width: 288, height: 56, wide: true },
  switch: { width: 159, height: 30, grow: 1.25 },
  tabs: { width: 356, height: 140, wide: true },
  text: { width: 356, height: 106, wide: true },
  textarea: { width: 288, height: 152, wide: true },
  toast: { width: 360, height: 98, wide: true },
  tooltip: { width: 192, height: 84, grow: 1.25 },
};
const OTHER: Size = { width: 320, height: 160 };

/** A bar as wide as a page would be tiny in a tile, so it keeps a readable size and runs off the edge. */
const BAR = { width: 760, scale: 0.72 };

const POPOVER_GAPS: Record<string, number> = { clay: 13, neumorph: 14, pixel: 15 };

const openLayers = layers as Record<string, { html: string; width: number; height: number } | undefined>;

/** A modal, toast, tooltip, menu or popover as it looks when open, from the markup `pnpm layers` keeps. */
function OpenLayer({ spec, skin }: { spec: ComponentSpec; skin: Skin }) {
  const { html, width, height } = openLayers[skin.name]!;
  // A menu opens from its own button, so the button is drawn closed above the open list.
  if (spec.name === "dropdown-menu")
    return (
      <div className="grid justify-items-start gap-1.5">
        <SkinPreview entry={findEntry(spec.name)!} skin={skin} />
        <div style={{ width, height }} dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    );
  if (spec.name === "tooltip")
    return (
      <div className="grid justify-items-center gap-2">
        <div className="*:max-w-none *:whitespace-nowrap" dangerouslySetInnerHTML={{ __html: html }} />
        <DemoTrigger>{spec.children?.default}</DemoTrigger>
      </div>
    );
  // A popover opens from its own button, so the button is drawn closed above the open panel and its tail,
  // as far from it as the skin places it: its sideOffset, less the 3px margin around the Pixel button.
  if (spec.name === "popover")
    return (
      <div className="grid justify-items-center" style={{ gap: POPOVER_GAPS[skin.slug] ?? 10 }}>
        <SkinPreview entry={findEntry(spec.name)!} skin={skin} />
        <div style={{ width, height }} dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    );
  // The transform makes this box the frame its fixed layer is placed in.
  return <div className="relative transform-[translateZ(0)] *:w-full!" style={{ width, height }} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** True once the element is on screen or close to it, and from then on. */
function useNear(from: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(from);
  useEffect(() => {
    if (near || !ref.current) return;
    // The docs panel scrolls inside the page, so its own margin is widened as well as the window's.
    const margins = { rootMargin: "600px 0px", scrollMargin: "600px 0px" };
    const observer = new IntersectionObserver(([entry]) => entry?.isIntersecting && setNear(true), margins);
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [near]);
  return [ref, near] as const;
}

/** Fetches a skin's code once it is needed. `ready` says the page has fetched it already. */
function useSkinCode(spec: ComponentSpec, skin: Skin, near: boolean, ready: boolean) {
  const [drawn, setDrawn] = useState(ready);
  useEffect(() => {
    if (drawn || !near) return;
    let stale = false;
    // A fetch that fails leaves the stage empty; the tile's name still opens the skin.
    loadSkinPage(spec, skin).then(
      () => !stale && setDrawn(true),
      () => {},
    );
    return () => {
      stale = true;
    };
  }, [drawn, near, spec, skin]);
  return drawn;
}

/**
 * The stage of a tile with the skin on it, scaled to fit a box of the given size.
 * It is a picture here, so it takes no clicks or focus of its own: the tile around it is the link.
 */
export function SkinThumb({ entry, skin, width, height, ready = false, className }: { entry: Entry; skin: Skin; width: number; height: number; ready?: boolean; className: string }) {
  const { spec } = entry;
  const [ref, near] = useNear(ready);
  const drawn = useSkinCode(spec, skin, near, ready);
  const layer = skin.name in openLayers;
  // An open layer in glass needs real edges behind it to bend, which its closed button did not.
  const folds = skin.preview?.backdrop === "folds" || (layer && skin.tags.includes("glass"));
  const mode = skin.modes.length === 1 ? skin.modes[0] : "";
  const fill = spec.preview?.layout === "fill";
  const size = SIZES[spec.name] ?? OTHER;

  let content: ReactNode = null;
  if (drawn && fill && spec.name === "background") {
    content = (
      <div className="absolute inset-0">
        <SkinPreview entry={entry} skin={skin} />
      </div>
    );
  } else if (drawn && fill) {
    content = (
      <div className="absolute top-1/2 left-5 grid origin-left -translate-y-1/2 *:w-full" style={{ width: BAR.width, scale: BAR.scale }}>
        <SkinPreview entry={entry} skin={skin} />
      </div>
    );
  } else if (drawn) {
    content = (
      <div className="absolute top-1/2 left-1/2 flex -translate-1/2 justify-center" style={{ width: size.wide ? size.width : "max-content", scale: Math.min(size.grow ?? 1, width / size.width, height / size.height) }}>
        {layer ? <OpenLayer spec={spec} skin={skin} /> : <SkinPreview entry={entry} skin={skin} />}
      </div>
    );
  }

  return (
    <div ref={ref} inert className={`relative isolate overflow-hidden rounded-[18px] ${mode} ${folds ? "" : "bg-site-stage"} ${className}`}>
      {/* Held still: a page of drifting sheets is a lot to look at, and to draw. */}
      {folds && (
        <div className="absolute inset-0 **:animate-none!">
          <Folds />
        </div>
      )}
      {content}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] ring-1 ring-black/10 transition-shadow duration-100 ring-inset group-hover:ring-black/25 dark:ring-white/[0.07] dark:group-hover:ring-white/20" />
    </div>
  );
}
