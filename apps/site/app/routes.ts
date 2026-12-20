import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("docs", "routes/docs/introduction.tsx"),
  route("docs/installation", "routes/docs/installation.tsx"),
  route("docs/theming", "routes/docs/theming.tsx"),
  route("docs/tokens", "routes/docs/tokens.tsx"),
  route("docs/mcp", "routes/docs/mcp.tsx"),
  route("llms.txt", "routes/llms.ts"),
  route("components", "routes/components.tsx"),
  route("components/:component", "routes/component.tsx"),
  route("components/:component/:skin", "routes/skin.tsx"),
  route("sitemap.xml", "routes/sitemap.ts"),
  // Tools for working on the site, served by the dev server only.
  ...((globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.NODE_ENV === "production" ? [] : [route("dev/og", "routes/dev/og.tsx"), route("dev/mcp", "routes/dev/mcp.tsx")]),
] satisfies RouteConfig;
