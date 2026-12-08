import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, ogImageFile } from "~/lib/site";

/** One step of the trail from the home page down to this page. The page itself comes last. */
export interface Crumb {
  name: string;
  path: string;
}

/** Search results cut a title off at about this many characters. */
const TITLE_MAX = 60;

/**
 * A page's title: its name, what it is, then the site. What it is can be said several ways, longest first,
 * and the longest that fits is used, so a long name loses detail instead of being cut off.
 */
export function pageTitle(name: string, kinds: string[] = []) {
  const full = (kind: string) => `${name}${kind ? ` ${kind}` : ""} · ${SITE_NAME}`;
  return full(kinds.find((kind) => full(kind).length <= TITLE_MAX) ?? "");
}

interface PageMeta {
  /** The full title, as the browser tab shows it. */
  title: string;
  /** The page's plain name, as the trail shows it. */
  name: string;
  description: string;
  path: string;
  /** What the share image shows, for people who cannot see it. */
  imageAlt: string;
  /** The pages above this one, nearest last. Home is added for you. */
  trail?: Crumb[];
  /** For a page that is a list of other pages: those pages, in the order shown. */
  list?: Crumb[];
}

/** A page's full address. Home has no trailing slash, like every other page. */
export const pageUrl = (path: string) => `${SITE_URL}${path === "/" ? "" : path}`;

/** The page described for machines: the site it belongs to, the page itself and the trail that leads to it. */
function structuredData({ title, name, description, path, trail = [], list }: PageMeta, image: string) {
  const url = pageUrl(path);
  const site = { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: SITE_NAME, description: SITE_DESCRIPTION, inLanguage: "en" };
  const page = {
    "@type": list ? "CollectionPage" : "WebPage",
    "@id": `${url}#page`,
    url,
    name: title,
    description,
    inLanguage: "en",
    isPartOf: { "@id": site["@id"] },
    primaryImageOfPage: { "@type": "ImageObject", url: image, width: 1200, height: 630 },
    ...(path === "/" ? {} : { breadcrumb: { "@id": `${url}#breadcrumb` } }),
    ...(list ? { mainEntity: { "@type": "ItemList", itemListElement: list.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, url: pageUrl(item.path) })) } } : {}),
  };
  if (path === "/") return { "@context": "https://schema.org", "@graph": [site, page] };
  const steps = [{ name: SITE_NAME, path: "/" }, ...trail, { name, path }];
  const breadcrumb = {
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: steps.map((step, i) => ({ "@type": "ListItem", position: i + 1, name: step.name, ...(i < steps.length - 1 ? { item: pageUrl(step.path) } : {}) })),
  };
  return { "@context": "https://schema.org", "@graph": [site, page, breadcrumb] };
}

/** Every tag a page needs to look right in search results and when its link is shared. */
export function pageMeta(page: PageMeta) {
  const { title, description, path, imageAlt } = page;
  const url = pageUrl(path);
  const image = `${SITE_URL}/og/${ogImageFile(path)}`;
  return [
    { title },
    { name: "description", content: description },
    { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1" },
    { tagName: "link", rel: "canonical", href: url },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:locale", content: "en_US" },
    { property: "og:url", content: url },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:image", content: image },
    { property: "og:image:type", content: "image/jpeg" },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: imageAlt },
    { name: "twitter:card", content: "summary_large_image" },
    { "script:ld+json": structuredData(page, image) },
  ];
}

/** For pages that are not part of the site's content, such as a missing page: a title, and a request to stay out of search. */
export const hiddenMeta = (title: string) => [{ title }, { name: "robots", content: "noindex" }];
