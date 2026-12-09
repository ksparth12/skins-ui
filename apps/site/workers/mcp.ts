import { createMcpHandler, type McpHttpHandler } from "@modelcontextprotocol/server";

/** Where the MCP server answers. */
export const MCP_PATH = "/mcp";

/** Requests are small JSON-RPC messages; anything far bigger is not one. */
const MAX_BODY_BYTES = 64 * 1024;

/**
 * Open to every origin: the server is public, read-only and takes no credentials or cookies,
 * so a browser-based client is as welcome as a desktop one.
 */
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Authorization, Mcp-Protocol-Version, Mcp-Session-Id, Last-Event-ID",
  "Access-Control-Expose-Headers": "Mcp-Protocol-Version, Mcp-Session-Id",
  "Access-Control-Max-Age": "86400",
};

/**
 * Stateless: every request builds its own server from the registry bundled with this deploy, so the
 * tools always describe exactly the skins `/r` serves, and nothing is kept between requests.
 * Clients on the 2026 protocol and on the 2025 one are both answered. The handler loads on the
 * first MCP request, so page requests never pay for it.
 */
let loading: Promise<McpHttpHandler> | undefined;
function load(): Promise<McpHttpHandler> {
  loading ??= Promise.all([import("~/lib/registry"), import("~/mcp/server")]).then(([{ registry, skinSource }, { createSkinsServer }]) =>
    createMcpHandler(() => createSkinsServer(registry, skinSource), { responseMode: "json", maxRequestBodySize: MAX_BODY_BYTES }),
  );
  // A failed load is forgotten, so the next request tries again.
  loading.catch(() => (loading = undefined));
  return loading;
}

function withHeaders(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(CORS)) headers.set(key, value);
  headers.set("Cache-Control", "no-store");
  headers.set("X-Robots-Tag", "noindex");
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

/** Answers the MCP path, or returns nothing so the page handler takes the request. */
export function mcp(request: Request): Promise<Response> | undefined {
  if (new URL(request.url).pathname !== MCP_PATH) return undefined;
  if (request.method === "OPTIONS") return Promise.resolve(withHeaders(new Response(null, { status: 204 })));
  return load()
    .then((handler) => handler.fetch(request))
    .then(withHeaders);
}
