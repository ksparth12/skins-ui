import type { ComponentType } from "react";

export interface PropSpec {
  name: string;
  type: "enum" | "boolean" | "node" | "string" | "data" | "function" | "number";
  /** For numbers: the range the playground slider covers. */
  min?: number;
  max?: number;
  step?: number;
  options?: string[];
  /** The component's own default. */
  default?: unknown;
  /** The value the playground starts with, when it differs from the default. */
  demo?: unknown;
  description?: string;
  /** Kept out of the playground controls. */
  hidden?: boolean;
}


export interface ComponentSpec {
  name: string;
  title: string;
  description: string;
  /** Other names people know this component by, in lower case: a switch is also a toggle. */
  aliases?: string[];
  export: string;
  children?: { control: "text" | "trigger" | "none"; label: string; default: string };
  props: PropSpec[];
  states: string[];
  /**
   * How the stage holds the component. `top` pins it under the stage's top edge, for components whose height
   * changes as you use them (a tab panel, a row opening), so the stage stays still while they grow.
   */
  preview?: { layout?: "center" | "top" | "fill"; height?: number };
  /** For components built from parts: every part a skin exports, in the order you use them. */
  parts?: Array<{ name: string; element: string; description: string }>;
}

export interface SkinMeta {
  name: string;
  component: string;
  title: string;
  description: string;
  tags: string[];
  modes: Array<"light" | "dark">;
  dependencies: string[];
  /** Fonts the skin draws with, by family name. Each one comes from the package `packages/tokens/fonts.ts` names. */
  fonts?: string[];
  author: string;
  featured?: boolean;
  /** What the site draws behind the preview: Folds gives glass real edges to bend. */
  preview?: { backdrop?: "folds" };
}

/** A skin as the catalogue knows it: its details, without its code. */
export interface Skin extends SkinMeta {
  slug: string;
  file: string;
}

/** A skin with its code fetched, ready to draw. */
export interface LoadedSkin extends Skin {
  source: string;
  Component: ComponentType<Record<string, unknown>>;
  /** Everything the skin's file exports, for components built from parts. */
  parts: Record<string, ComponentType<Record<string, unknown>>>;
}

export interface Entry {
  spec: ComponentSpec;
  skins: Skin[];
}

type SkinModule = Record<string, ComponentType<Record<string, unknown>>>;

// The catalogue (names, descriptions, props) is small and every page needs it, so it ships with the site.
// A skin's code and source are fetched only by the page that draws it, so the site stays light however many skins there are.
const specs = import.meta.glob<ComponentSpec>("../../../../registry/*/component.json", { eager: true, import: "default" });
const metas = import.meta.glob<SkinMeta>("../../../../registry/*/*/meta.json", { eager: true, import: "default" });
const modules = import.meta.glob<SkinModule>("../../../../registry/*/*/*.tsx");
const sources = import.meta.glob<string>("../../../../registry/*/*/*.tsx", { query: "?raw", import: "default" });

const folderOf = (path: string) => path.split("/").slice(-3, -1) as [string, string];
const modulePaths = new Map<string, string>();

function load(): Entry[] {
  const entries = Object.values(specs).map((spec) => ({ spec, skins: [] as Skin[] }));
  for (const [path, meta] of Object.entries(metas)) {
    const [component, slug] = folderOf(path);
    const entry = entries.find((e) => e.spec.name === component);
    if (!entry) continue;
    const file = `${meta.name}.tsx`;
    const modulePath = path.replace("meta.json", file);
    if (!modules[modulePath]) throw new Error(`${meta.name}: ${file} is missing`);
    modulePaths.set(meta.name, modulePath);
    entry.skins.push({ ...meta, slug, file });
  }
  for (const e of entries) e.skins.sort((a, b) => Number(b.featured ?? false) - Number(a.featured ?? false) || a.title.localeCompare(b.title));
  return entries.sort((a, b) => a.spec.title.localeCompare(b.spec.title));
}

export const registry = load();

export const findEntry = (component: string | undefined) => registry.find((e) => e.spec.name === component);

export const skinPath = (component: string, slug: string) => `/components/${component}/${slug}`;

const ready = new Map<string, LoadedSkin>();
const pending = new Map<string, Promise<LoadedSkin>>();

/** Fetches a skin's code and source. Asking again returns the same answer without fetching twice. */
export function loadSkin(skin: Skin): Promise<LoadedSkin> {
  const known = pending.get(skin.name);
  if (known) return known;
  const path = modulePaths.get(skin.name)!;
  const spec = findEntry(skin.component)!.spec;
  const loading = Promise.all([modules[path]!(), sources[path]!()]).then(([parts, source]) => {
    const Component = parts[spec.export];
    if (!Component) throw new Error(`${skin.name}: ${skin.file} must export ${spec.export}`);
    const missing = (spec.parts ?? []).filter((p) => !parts[p.name]).map((p) => p.name);
    if (missing.length) throw new Error(`${skin.name}: ${skin.file} must also export ${missing.join(", ")}`);
    const full = { ...skin, source, Component, parts };
    ready.set(skin.name, full);
    return full;
  });
  // A failed fetch is forgotten, so the next visit to the page tries again.
  loading.catch(() => pending.delete(skin.name));
  pending.set(skin.name, loading);
  return loading;
}

/** A skin's source code on its own, without running it, for the tools that only show code. */
export const skinSource = (skin: Skin): Promise<string> => sources[modulePaths.get(skin.name)!]!();

/** A skin whose code was fetched before the page drew: by the page's loader, or on first load by the browser entry. */
export function loaded(skin: Skin): LoadedSkin {
  const full = ready.get(skin.name);
  if (!full) throw new Error(`${skin.name} was drawn before its code was fetched`);
  return full;
}

/** Every skin at once, for the tools that draw many of them on one page. */
export const loadAllSkins = () => Promise.all(registry.flatMap((e) => e.skins.map(loadSkin)));
