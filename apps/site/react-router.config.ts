import type { Config } from "@react-router/dev/config";
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const registry = fileURLToPath(new URL("../../registry/", import.meta.url));
const dirs = (path: string) => readdirSync(path).filter((name) => !name.startsWith(".") && name !== "node_modules" && statSync(join(path, name)).isDirectory());

/** Every component page with its skin pages under it, found from the registry folders. */
const componentPages = () => dirs(registry).flatMap((component) => [`/components/${component}`, ...dirs(join(registry, component)).map((skin) => `/components/${component}/${skin}`)]);

export default {
  ssr: true,
  // Public pages are rendered once at build time and served as static files.
  prerender: () => ["/", "/sitemap.xml", "/docs", "/docs/installation", "/docs/theming", "/docs/tokens", "/docs/mcp", "/llms.txt", "/components", ...componentPages()],
} satisfies Config;
