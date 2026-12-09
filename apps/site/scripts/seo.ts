/**
 * Reads every page of the finished build and fails when one of them would let a search engine down.
 * It runs after `pnpm build`, so a new skin or page is held to the same rules as the rest without anyone listing it.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const SITE_URL = "https://skinsui.dev";
const TITLE_MAX = 60;
const DESCRIPTION_MIN = 50;
const DESCRIPTION_MAX = 160;

const root = fileURLToPath(new URL("../build/client/", import.meta.url));
if (!existsSync(root)) {
  console.error("No build found. Run `pnpm build` first.");
  process.exit(1);
}

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

/** The address a built file is served at, with forward slashes on every system: `/docs/index.html`. */
const servedAt = (file: string) => `/${relative(root, file).split(sep).join("/")}`;

const files = walk(root);
const served = new Set(files.map(servedAt));

/** The address a prerendered page is served at: `/docs/index.html` is `/docs`. */
const pagePath = (file: string) => servedAt(file).replace(/\/index\.html$/, "") || "/";
const pages = files.filter((f) => servedAt(f).endsWith("/index.html") && !servedAt(f).startsWith("/r/")).map((file) => ({ path: pagePath(file), html: readFileSync(file, "utf8") }));
const pagePaths = new Set(pages.map((p) => p.path));

const decode = (s: string) => s.replaceAll("&amp;", "&").replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">");
const attr = (tag: string, name: string) => {
  const found = new RegExp(`\\s${name}="([^"]*)"`, "i").exec(tag);
  return found ? decode(found[1]!) : null;
};
const tags = (html: string, name: string) => html.match(new RegExp(`<${name}\\b[^>]*>`, "gi")) ?? [];
const text = (html: string) => decode(html.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();

const problems: string[] = [];
const titles = new Map<string, string>();
const descriptions = new Map<string, string>();

for (const { path, html } of pages) {
  const fail = (message: string) => problems.push(`${path}: ${message}`);
  const head = html.slice(0, html.indexOf("</head>"));
  const body = html.slice(html.indexOf("<body"));
  const url = `${SITE_URL}${path === "/" ? "" : path}`;
  const metas = tags(head, "meta");
  const meta = (key: string) => metas.filter((m) => attr(m, "name") === key || attr(m, "property") === key).map((m) => attr(m, "content") ?? "");
  const one = (key: string) => {
    const found = meta(key);
    if (found.length !== 1) fail(`needs exactly one ${key} tag, found ${found.length}`);
    else if (!found[0]) fail(`${key} is empty`);
    return found[0] ?? "";
  };

  if (!/^<!DOCTYPE html><html lang="en"/i.test(html)) fail("must open with a doctype and <html lang>");
  if (!/<meta charSet="utf-8"\/>/i.test(head.slice(0, 200))) fail("charset must come first in the head");
  if (meta("viewport")[0] !== "width=device-width, initial-scale=1") fail("viewport tag is missing or wrong");
  if (meta("robots").some((r) => /noindex|nofollow/.test(r))) fail("is in the build but tells robots to stay away");

  const titleTags = head.match(/<title>([^<]*)<\/title>/g) ?? [];
  const title = decode(titleTags[0]?.replace(/<\/?title>/g, "") ?? "");
  if (titleTags.length !== 1 || !title) fail(`needs exactly one title, found ${titleTags.length}`);
  if (title.length > TITLE_MAX) fail(`title is ${title.length} characters, over ${TITLE_MAX}`);
  if (titles.has(title)) fail(`shares its title with ${titles.get(title)}`);
  titles.set(title, path);

  const description = one("description");
  if (description.length < DESCRIPTION_MIN || description.length > DESCRIPTION_MAX) fail(`description is ${description.length} characters, outside ${DESCRIPTION_MIN} to ${DESCRIPTION_MAX}`);
  if (descriptions.has(description)) fail(`shares its description with ${descriptions.get(description)}`);
  descriptions.set(description, path);

  const canonicals = tags(head, "link").filter((l) => attr(l, "rel") === "canonical").map((l) => attr(l, "href"));
  if (canonicals.length !== 1 || canonicals[0] !== url) fail(`canonical must be ${url}, found ${canonicals.join(", ") || "none"}`);

  if (one("og:url") !== url) fail("og:url differs from the canonical");
  if (one("og:title") !== title) fail("og:title differs from the title");
  if (one("og:description") !== description) fail("og:description differs from the description");
  for (const key of ["og:type", "og:site_name", "og:locale", "og:image:alt", "og:image:width", "og:image:height", "twitter:card"]) one(key);
  const image = one("og:image");
  if (!image.startsWith(`${SITE_URL}/`)) fail("og:image must be a full address on this site");
  // Share images are drawn by `pnpm og`, which a plain build skips. When they are there, each page must have its own.
  else if (existsSync(join(root, "og")) && !served.has(image.slice(SITE_URL.length))) fail(`share image ${image} is not in the build`);

  const data = [...head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]!);
  if (data.length === 0) fail("has no structured data");
  for (const json of data) {
    try {
      const graph = (JSON.parse(json) as { "@graph"?: { "@type": string; itemListElement?: { item?: string }[] }[] })["@graph"] ?? [];
      for (const node of graph) for (const crumb of node.itemListElement ?? []) if (crumb.item && !pagePaths.has(crumb.item.slice(SITE_URL.length) || "/")) fail(`breadcrumb points at ${crumb.item}, which is not a page`);
    } catch {
      fail("structured data is not valid JSON");
    }
  }

  const headings = [...body.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => ({ level: Number(m[1]), text: text(m[2]!) }));
  if (headings.filter((h) => h.level === 1).length !== 1) fail(`needs exactly one h1, found ${headings.filter((h) => h.level === 1).length}`);
  if (headings[0]?.level !== 1) fail(`first heading is an h${headings[0]?.level} ("${headings[0]?.text}"), not the h1`);
  headings.forEach((h, i) => {
    if (!h.text) fail(`an h${h.level} is empty`);
    const before = headings[i - 1];
    if (before && h.level > before.level + 1) fail(`"${h.text}" jumps from h${before.level} to h${h.level}`);
  });
  if ((body.match(/<main\b/g) ?? []).length !== 1) fail("needs exactly one <main>");

  for (const img of tags(body, "img")) {
    const src = attr(img, "src") ?? "";
    if (!attr(img, "alt")?.trim() && attr(img, "aria-hidden") !== "true") fail(`image ${src} has no alt text`);
    // An image that fills a frame gets its size from the frame; any other needs its own, or the page shifts as it loads.
    const framed = /\bsize-full\b/.test(attr(img, "class") ?? "");
    if (!framed && (!attr(img, "width") || !attr(img, "height"))) fail(`image ${src} has no width and height, so the page shifts as it loads`);
    if (src.startsWith("http:")) fail(`image ${src} is not served over https`);
    if (src.startsWith("/") && !served.has(src)) fail(`image ${src} is not in the build`);
  }

  for (const link of tags(body, "a")) {
    const href = attr(link, "href");
    if (href === null) continue;
    if (!href || href.startsWith("javascript:")) fail("has a link that leads nowhere");
    else if (href.startsWith("#")) continue;
    else if (href.startsWith("http:")) fail(`links to ${href} without https`);
    else if (href.startsWith("/")) {
      const target = href.split(/[?#]/)[0]!;
      if (!pagePaths.has(target) && !served.has(target)) fail(`links to ${href}, which is not a page in the build (a redirect or a dead end)`);
    } else if (/^https?:/.test(href) && attr(link, "target") === "_blank" && !/noopener|noreferrer/.test(attr(link, "rel") ?? "")) fail(`opens ${href} in a new tab without rel="noopener"`);
  }
}

const sitemap = readFileSync(join(root, "sitemap.xml"), "utf8");
const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!.slice(SITE_URL.length) || "/");
for (const path of listed) if (!pagePaths.has(path)) problems.push(`sitemap.xml: lists ${path}, which is not a page in the build`);
for (const path of pagePaths) if (!listed.includes(path)) problems.push(`sitemap.xml: leaves out ${path}`);
if (new Set(listed).size !== listed.length) problems.push("sitemap.xml: lists a page twice");
const today = new Date().toISOString().slice(0, 10);
for (const [, date] of sitemap.matchAll(/<lastmod>([^<]*)<\/lastmod>/g)) if (!/^\d{4}-\d{2}-\d{2}$/.test(date!) || date! > today) problems.push(`sitemap.xml: ${date} is not a day that has happened`);

const robots = readFileSync(join(root, "robots.txt"), "utf8");
if (!robots.includes(`Sitemap: ${SITE_URL}/sitemap.xml`)) problems.push("robots.txt: does not name the sitemap");
if (/^Disallow:\s*\/\s*$/m.test(robots)) problems.push("robots.txt: blocks the whole site");
for (const file of ["/favicon.ico", "/favicon.svg", "/apple-touch-icon.png", "/_headers"]) if (!served.has(file)) problems.push(`${file}: missing from the build`);

if (problems.length > 0) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} problems across ${pages.length} pages.`);
  process.exit(1);
}
console.log(`${pages.length} pages pass every search check.`);
