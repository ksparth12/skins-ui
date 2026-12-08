import { ANALYTICS_EVENT_PATH, ANALYTICS_ORIGIN, ANALYTICS_SCRIPT_ID, ANALYTICS_SCRIPT_PATH } from "../app/lib/analytics";
import { SITE_DOMAIN } from "../app/lib/site";

/** An event is a few hundred bytes. Anything far bigger is not ours. */
const MAX_EVENT_BYTES = 8 * 1024;
/** How long browsers and the edge keep the tracker before asking again, so a settings change shows within the hour. */
const SCRIPT_MAX_AGE = 3600;

/** The edge cache of this Worker. The browser's own type for `caches` does not list it. */
const edge = (caches as unknown as { default: Cache }).default;

const empty = (status: number, headers?: HeadersInit) => new Response(null, { status, headers: { "Cache-Control": "no-store", ...headers } });

/** The tracker, fetched from the statistics server and kept at the edge. */
async function script(request: Request, ctx: ExecutionContext) {
  if (request.method !== "GET" && request.method !== "HEAD") return empty(405, { Allow: "GET, HEAD" });
  const key = new Request(new URL(ANALYTICS_SCRIPT_PATH, request.url));
  const cached = await edge.match(key);
  if (cached) return cached;

  let upstream: Response;
  try {
    upstream = await fetch(`${ANALYTICS_ORIGIN}/js/${ANALYTICS_SCRIPT_ID}.js`, { signal: AbortSignal.timeout(5000) });
  } catch {
    return empty(502);
  }
  if (!upstream.ok) return empty(502);

  const response = new Response(upstream.body, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": `public, max-age=${SCRIPT_MAX_AGE}`,
      "X-Content-Type-Options": "nosniff",
    },
  });
  ctx.waitUntil(edge.put(key, response.clone()));
  return response;
}

/**
 * Passes one event on. The statistics server tells visitors apart by address and browser, so both
 * are sent as the visitor's own. Without them every visit would look like one person in one place.
 */
async function event(request: Request) {
  if (request.method !== "POST") return empty(405, { Allow: "POST" });
  // Set by Cloudflare on every request from outside, and not something a visitor can fake.
  const ip = request.headers.get("CF-Connecting-IP");
  // Anywhere but the live site (local work, a preview) there is no real visitor to report.
  if (!ip || new URL(request.url).hostname !== SITE_DOMAIN) return empty(202);

  const body = await request.text();
  if (!body || body.length > MAX_EVENT_BYTES) return empty(400);
  try {
    if ((JSON.parse(body) as { d?: unknown }).d !== SITE_DOMAIN) return empty(400);
  } catch {
    return empty(400);
  }

  const headers = new Headers({ "Content-Type": "text/plain", "X-Plausible-IP": ip });
  const userAgent = request.headers.get("User-Agent");
  if (userAgent) headers.set("User-Agent", userAgent);

  try {
    const upstream = await fetch(`${ANALYTICS_ORIGIN}/api/event`, { method: "POST", headers, body, signal: AbortSignal.timeout(5000) });
    const dropped = upstream.headers.get("X-Plausible-Dropped");
    return empty(upstream.status, dropped ? { "X-Plausible-Dropped": dropped } : undefined);
  } catch {
    return empty(502);
  }
}

/** Answers the statistics paths, or returns nothing so the page handler takes the request. */
export function analytics(request: Request, ctx: ExecutionContext): Promise<Response> | undefined {
  const { pathname } = new URL(request.url);
  if (pathname === ANALYTICS_SCRIPT_PATH) return script(request, ctx);
  if (pathname === ANALYTICS_EVENT_PATH) return event(request);
  return undefined;
}
