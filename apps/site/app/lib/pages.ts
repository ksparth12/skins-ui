/** The pages that list things: every component, and every skin of one component. */
import { registry, type Entry } from "~/lib/registry";

export const COMPONENTS_PATH = "/components";
export const componentPath = (name: string) => `${COMPONENTS_PATH}/${name}`;

const withArticle = (word: string) => `${/^[aeiou]/i.test(word) ? "an" : "a"} ${word}`;

/** The other names people know a component by, as a sentence: "Also called a toggle." */
export function alsoCalled(entry: Entry) {
  const names = (entry.spec.aliases ?? []).map(withArticle);
  if (names.length === 0) return "";
  return `Also called ${names.length > 1 ? `${names.slice(0, -1).join(", ")} or ${names.at(-1)}` : names[0]}.`;
}

/** A style belongs to the whole library, not to one component, once this many components come in it. */
const SHARED_BY = 8;

/** The styles many components come in, the most common first. */
export function sharedStyles() {
  const found = new Map<string, { slug: string; title: string; count: number }>();
  for (const { slug, title } of registry.flatMap((e) => e.skins)) {
    const style = found.get(title) ?? { slug, title, count: 0 };
    found.set(title, { ...style, count: style.count + 1 });
  }
  return [...found.values()].filter((s) => s.count >= SHARED_BY).sort((a, b) => b.count - a.count || a.title.localeCompare(b.title));
}

/** The page that lists every component. */
export function componentsPage() {
  const skins = registry.reduce((n, e) => n + e.skins.length, 0);
  return {
    name: "Components",
    kinds: ["for React and Tailwind CSS", "for React"],
    lead: `${registry.length} components, each in several looks. Pick a style to see them all wear it.`,
    description: `${registry.length} React components, each drawn in several skins that share the same props. ${skins} skins in all, built with Tailwind CSS.`,
  };
}

/** The page that lists every skin of one component. */
export function componentPage(entry: Entry) {
  const kind = entry.spec.title.toLowerCase();
  const count = entry.skins.length;
  return {
    name: entry.spec.title,
    /** What people type when they look for one: "React modal". */
    search: `React ${kind} ${count === 1 ? "component" : "components"}`,
    kinds: ["for Tailwind CSS"],
    // The other names come first when there is room, because they are the words some people search by.
    description: [`${entry.spec.description} ${alsoCalled(entry)}`.trim(), entry.spec.description]
      .map((start) => `${start} ${count} ${kind} ${count === 1 ? "skin" : "skins"} for React and Tailwind CSS, all with the same props.`)
      .find((text, i, all) => text.length <= 160 || i === all.length - 1)!,
  };
}
