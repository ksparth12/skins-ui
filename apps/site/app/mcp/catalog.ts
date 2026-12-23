/**
 * Finds components and skins from the words people and agents use for them: `button-glass`,
 * `glass button`, `@skins/button-glass`, an import path, an alias such as `dialog`, or a near miss.
 */
import type { Entry, Skin } from "~/lib/registry";

/** Lower case, words split on spaces, hyphens and underscores, without a path, extension or namespace. */
export function normalise(input: string): string {
  const last = input.trim().toLowerCase().split(/[\\/]/).pop() ?? "";
  return last
    .replace(/^@skins[/:]/, "")
    .replace(/\.(tsx|ts|jsx|js|json)$/, "")
    .replace(/[\s_-]+/g, " ")
    .trim();
}

const words = (input: string) => normalise(input).split(" ").filter(Boolean);
const plain = (input: string) => normalise(input).replace(/ /g, "");

const exactly = (name: string, wanted: string) => name === wanted;
/** "buttons" for button, and "tab" for tabs. */
const asPlural = (name: string, wanted: string) => [`${name}s`, `${name}es`].includes(wanted) || [`${wanted}s`, `${wanted}es`].includes(name);
const ownNames = (e: Entry) => [e.spec.name, e.spec.title].map(plain);
const aliasNames = (e: Entry) => (e.spec.aliases ?? []).map(plain);

/**
 * A component by its name, title or one of its aliases, singular or plural. A component's own name
 * always wins over another component's alias, and an exact word over a plural.
 */
export function findComponent(entries: Entry[], input: string): Entry | undefined {
  const wanted = plain(input);
  for (const matches of [exactly, asPlural]) {
    for (const names of [ownNames, aliasNames]) {
      const found = entries.find((e) => names(e).some((n) => matches(n, wanted)));
      if (found) return found;
    }
  }
  return undefined;
}

/** A skin of one component by its style: the folder name, the title, or a tag only it carries. */
export function findStyle(entry: Entry, input: string): Skin | undefined {
  const wanted = plain(input);
  const exact = entry.skins.find((s) => plain(s.slug) === wanted || plain(s.title) === wanted);
  if (exact) return exact;
  const tagged = entry.skins.filter((s) => s.tags.some((t) => plain(t) === wanted));
  return tagged.length === 1 ? tagged[0] : undefined;
}

function distance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]!;
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const next = Math.min(row[j]! + 1, row[j - 1]! + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = row[j]!;
      row[j] = next;
    }
  }
  return row[b.length]!;
}

/** A skin, or why there is none: `entry` is the component the input named, when it named one. */
export type Found = { skin: Skin; entry: Entry; note?: string } | { error: string; suggestions: string[]; entry?: Entry };

/** A skin from any of the ways it is named, or the closest names when there is no clear match. */
export function findSkin(entries: Entry[], input: string): Found {
  const all = entries.flatMap((entry) => entry.skins.map((skin) => ({ skin, entry })));
  const wanted = normalise(input);
  const byName = all.find(({ skin }) => normalise(skin.name) === wanted);
  if (byName) return byName;

  // "glass button", "button glass", "segmented control pixel": the component on one side, the style on the other.
  const parts = words(input);
  let missing: { entry: Entry; style: string; elsewhere: string[] } | undefined;
  for (let cut = 1; cut < parts.length; cut++) {
    for (const [a, b] of [[parts.slice(0, cut), parts.slice(cut)], [parts.slice(cut), parts.slice(0, cut)]] as const) {
      const entry = findComponent(entries, a.join(" "));
      if (!entry) continue;
      const style = b.join(" ");
      const skin = findStyle(entry, style);
      if (skin) return { skin, entry };
      const elsewhere = componentsWithStyle(entries, style);
      if (elsewhere.length) missing ??= { entry, style, elsewhere };
    }
  }
  // A real style on a component that lacks it is not a typo, so it is never read as a different look.
  if (missing) {
    const { entry, style, elsewhere } = missing;
    return {
      error: `${entry.spec.title} has no "${style}" skin. Its skins are ${entry.skins.map((s) => s.slug).join(", ")}. "${style}" exists for ${elsewhere.join(", ")}.`,
      suggestions: entry.skins.map((s) => s.name),
      entry,
    };
  }

  const ranked = all.map((x) => ({ ...x, d: distance(wanted.replace(/ /g, "-"), x.skin.name) })).sort((a, b) => a.d - b.d);
  const [best, second] = ranked;
  if (best && best.d <= 2 && (!second || second.d > best.d)) return { skin: best.skin, entry: best.entry, note: `Read "${input}" as ${best.skin.name}.` };

  const entry = parts.map((_, i) => findComponent(entries, parts.slice(0, i + 1).join(" ")) ?? findComponent(entries, parts.slice(i).join(" "))).find(Boolean);
  const suggestions = entry ? entry.skins.map((s) => s.name) : ranked.slice(0, 5).map((x) => x.skin.name);
  const error = entry
    ? `${entry.spec.title} has no skin called "${input}". Its skins are ${entry.skins.map((s) => s.slug).join(", ")}.`
    : `No skin is called "${input}".`;
  return { error, suggestions, ...(entry ? { entry } : {}) };
}

/** Every component that has a skin in this style, for when the one asked for does not. */
export const componentsWithStyle = (entries: Entry[], style: string) =>
  entries.filter((e) => findStyle(e, style)).map((e) => e.spec.name);

export interface SearchOptions {
  query?: string;
  component?: Entry;
  style?: string;
  mode?: "light" | "dark";
}

/**
 * Skins ranked by how well they match the query. Every word of the query has to match something:
 * the skin's style or title, its component's name, title or aliases, its tags, or its description.
 */
export function searchSkins(entries: Entry[], { query = "", component, style, mode }: SearchOptions) {
  const terms = words(query).filter((w) => !["a", "an", "the", "skin", "skins", "style", "with", "for", "and", "react", "component"].includes(w));
  const scored = (component ? [component] : entries).flatMap((entry) =>
    entry.skins
      .filter((s) => (!style || findStyle(entry, style) === s) && (!mode || s.modes.includes(mode)))
      .map((skin) => {
        // Singular and plural both count: "tab" finds tabs, "buttons" finds button.
        const forms = (list: string[]) => list.flatMap((w) => [w, `${w}s`, ...(w.endsWith("s") ? [w.slice(0, -1)] : [])]);
        const fields: Array<[string[], number]> = [
          [[skin.slug, ...words(skin.title)], 10],
          // A component's own name scores above another's alias, so "text" ranks text before input ("text field").
          [forms([entry.spec.name, ...words(entry.spec.title)]), 8],
          [forms((entry.spec.aliases ?? []).flatMap(words)), 7],
          [skin.tags.flatMap(words), 6],
          [words(skin.description), 2],
        ];
        let score = 0;
        for (const term of terms) {
          const hit = fields.find(([list]) => list.some((w) => w === term || (term.length > 3 && w.startsWith(term))));
          if (!hit) return null;
          score += hit[1];
        }
        return { skin, entry, score: score + (skin.featured ? 1 : 0) };
      })
      .filter((x) => x !== null),
  );
  return scored.sort((a, b) => b.score - a.score || a.entry.spec.title.localeCompare(b.entry.spec.title) || a.skin.title.localeCompare(b.skin.title));
}
