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
  "Access-Control-Allow-Headers": "Content-Type, Accept, Authorization, Mcp-Protocol-Version, Mcp-Session-Id, Mcp-Method, Mcp-Name, Last-Event-ID",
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

function withHeaders(response: Response, request: Request): Response {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(CORS)) headers.set(key, value);
  // A preflight gets back the headers it asks for, so headers a later protocol adds are never blocked.
  const asked = request.headers.get("Access-Control-Request-Headers");
  if (request.method === "OPTIONS" && asked) {
    headers.set("Access-Control-Allow-Headers", asked);
    headers.set("Vary", "Access-Control-Request-Headers");
  }
  headers.set("Cache-Control", "no-store");
  headers.set("X-Robots-Tag", "noindex");
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

/** A JSON-RPC error for when the server itself could not answer, so a client sees why instead of a bare 500. */
const failed = () =>
  Response.json({ jsonrpc: "2.0", id: null, error: { code: -32603, message: "The Skins UI MCP server could not start. Try again." } }, { status: 500 });

/** Answers the MCP path, with or without a trailing slash, or returns nothing so the page handler takes the request. */
export function mcp(request: Request): Promise<Response> | undefined {
  if (new URL(request.url).pathname.replace(/\/+$/, "") !== MCP_PATH) return undefined;
  if (request.method === "OPTIONS") return Promise.resolve(withHeaders(new Response(null, { status: 204 }), request));
  return load()
    .then((handler) => handler.fetch(request))
    .catch(failed)
    .then((response) => withHeaders(response, request));
}
