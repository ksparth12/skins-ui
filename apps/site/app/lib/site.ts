/** Where the source lives. */
export const GITHUB_REPO = "ksparth12/skins-ui";
export const GITHUB_URL = `https://github.com/${GITHUB_REPO}`;
const API_URL = `https://api.github.com/repos/${GITHUB_REPO}`;

/** How long the server trusts an answer: a count for ten minutes, a refusal for one. */
const KEEP_COUNT = 10 * 60 * 1000;
const KEEP_REFUSAL = 60 * 1000;
let kept: { n: number | null; at: number } | null = null;

async function askGitHub(signal?: AbortSignal): Promise<number | null> {
  try {
    // GitHub refuses server requests without a User-Agent; browsers send their own.
    const headers: Record<string, string> = { Accept: "application/vnd.github+json" };
    if (typeof window === "undefined") headers["User-Agent"] = "skins-ui-site";
    const res = await fetch(API_URL, { headers, signal });
    if (!res.ok) return null;
    const data = (await res.json()) as { stargazers_count?: unknown };
    return typeof data.stargazers_count === "number" ? data.stargazers_count : null;
  } catch {
    return null;
  }
}

/**
 * The repository's star count, or null when GitHub can't say (offline, rate limited).
 * The server keeps the answer, so building every page asks GitHub once, not once per page.
 * A browser asks each time: the star button does its own remembering there.
 */
export async function fetchStars(signal?: AbortSignal): Promise<number | null> {
  if (typeof window !== "undefined") return askGitHub(signal);
  const now = Date.now();
  if (kept && now - kept.at < (kept.n === null ? KEEP_REFUSAL : KEEP_COUNT)) return kept.n;
  const n = await askGitHub(signal);
  kept = { n, at: Date.now() };
  return n;
}

/** Where the site is served. */
export const SITE_DOMAIN = "skinsui.dev";
export const SITE_URL = `https://${SITE_DOMAIN}`;
export const SITE_NAME = "Skins UI";
/** The home page's title in search results and browser tabs. */
export const SITE_TITLE = "Skins UI: React components in many skins";
/** The site in one line, wherever it has to introduce itself. */
export const SITE_DESCRIPTION = "Every skin of a component shares the same props, so changing its look is a one-line edit.";

/** The default Hue in sRGB, for places that take one fixed colour: the browser bar and link previews. */
export const BRAND_COLOUR = "#146bff";

/** The share image file for a page path: `/` is home.jpg, `/components/card/glass` is components-card-glass.jpg. */
export const ogImageFile = (path: string) => `${path === "/" ? "home" : path.slice(1).replaceAll("/", "-")}.jpg`;
