import type { ComponentType, ReactNode } from "react";
import { findEntry, loadSkin, type ComponentSpec, type Entry, type LoadedSkin, type PropSpec, type Skin } from "~/lib/registry";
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
