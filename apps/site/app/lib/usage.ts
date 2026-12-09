/**
 * Usage code for a component, written from its shared props. The playground shows it under each skin,
 * and the MCP server hands the same code to coding agents, so both always agree.
 */
import { demos, type Values } from "~/demos/index";
import type { ComponentSpec, PropSpec } from "~/lib/registry";

/** Where the playground puts an icon on a button. */
export type IconPlace = "none" | "before" | "after" | "only";

/** The values the playground starts with: the demo value when there is one, otherwise the default. */
export const startOf = (spec: ComponentSpec): Values =>
  Object.fromEntries(
    [...spec.props, ...(demos[spec.name]?.controls ?? [])].filter((p) => (p.demo ?? p.default) !== undefined).map((p) => [p.name, p.demo ?? p.default]),
  );

/** The component's own defaults, which usage code leaves out. */
const realDefaultsOf = (spec: ComponentSpec): Values =>
  Object.fromEntries(spec.props.filter((p) => p.default !== undefined).map((p) => [p.name, p.default]));

function jsxValue(p: PropSpec, v: unknown): string | null {
  if (p.type === "boolean") return v === true ? p.name : `${p.name}={false}`;
  if (p.type === "enum" || p.type === "string") return `${p.name}="${String(v)}"`;
  if (p.type === "number") return `${p.name}={${String(v)}}`;
  if (p.type === "data" && Array.isArray(v)) {
    const rows = v.map((row) => `    ${JSON.stringify(row).replace(/"(\w+)":/g, "$1: ").replace(/,(?=\w+:)/g, ", ")},`);
    return `${p.name}={[\n${rows.join("\n")}\n  ]}`;
  }
  return null;
}

/** The element for a component with these values, leaving out every prop that is at its default. */
export function usage(spec: ComponentSpec, values: Values, text: string, icon: IconPlace): string {
  const defaults = realDefaultsOf(spec);
  const attrs: string[] = [];
  for (const p of spec.props) {
    const v = values[p.name];
    if (v === undefined || v === defaults[p.name] || p.type === "node" || p.type === "function") continue;
    const a = jsxValue(p, v);
    if (a) attrs.push(a);
  }
  if (icon === "before" || icon === "only") attrs.push("icon={<PlusIcon />}");
  if (icon === "after") attrs.push("iconRight={<ArrowIcon />}");
  if (icon === "only") attrs.push(`aria-label="${text || "Add"}"`);
  const tag = spec.export;
  const control = spec.children?.control ?? "none";
  const open = attrs.length > 2 ? `<${tag}\n  ${attrs.join("\n  ")}\n` : `<${tag}${attrs.length ? " " + attrs.join(" ") : ""}`;
  if (control === "none" || icon === "only" || !text) return `${open}${attrs.length > 2 ? "" : " "}/>`;
  const child = control === "trigger" ? `<button>${text}</button>` : text;
  return `${open}>${child}</${tag}>`;
}
