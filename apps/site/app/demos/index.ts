import type { ComponentType, ReactNode } from "react";
import { findEntry, loadSkin, registry, type ComponentSpec, type Entry, type LoadedSkin, type PropSpec, type Skin } from "~/lib/registry";
import { card } from "~/demos/card";
import { toast } from "~/demos/toast";

type Parts = LoadedSkin["parts"];
export type Values = Record<string, unknown>;

/**
 * How the playground shows a component built from parts: the controls it adds on top of the
 * component's own props, the composition it draws, and the matching usage code.
 */
export interface Demo {
  controls: PropSpec[];
  render: (args: { parts: Parts; values: Values; skin: string; Button: ComponentType<Record<string, unknown>> }) => ReactNode;
  usage: (args: { values: Values; skin: string; slug: string; button: string }) => string;
  /** The button skin each skin pairs with, when it is not the one of the same name. */
  buttons?: Record<string, string>;
}

export const demos: Record<string, Demo> = { card, toast };

/** The button skin a demo pairs with: the one of the same style, or Flat when there is none. */
export function pairedButton(spec: ComponentSpec, skin: Skin) {
  const buttons = findEntry("button")?.skins ?? [];
  const wanted = demos[spec.name]?.buttons?.[skin.slug] ?? skin.slug;
  return buttons.find((b) => b.slug === wanted) ?? buttons.find((b) => b.slug === "flat") ?? buttons[0];
}

/** Fetches everything a skin's page draws: the skin, and the button its demo pairs it with. */
export async function loadSkinPage(spec: ComponentSpec, skin: Skin) {
  const button = demos[spec.name] ? pairedButton(spec, skin) : undefined;
  await Promise.all([loadSkin(skin), button && loadSkin(button)]);
}

/** Fetches every skin of a component, for the page that shows them side by side. */
export const loadComponentPage = (entry: Entry) => Promise.all(entry.skins.map((skin) => loadSkinPage(entry.spec, skin)));

/** How many skins of each component its shelf on the components page shows. */
export const SHELF = 3;
/** How many shelves are drawn with that page: enough to fill a tall screen. */
export const SHELVES_READY = 4;

/** Fetches the skins on the first shelves of the components page. */
export const loadFirstShelves = () =>
  Promise.all(
    registry
      .filter((e) => e.skins.length > 0)
      .slice(0, SHELVES_READY)
      .flatMap((e) => e.skins.slice(0, SHELF).map((skin) => loadSkinPage(e.spec, skin))),
  );
