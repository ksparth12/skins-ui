import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // The site's own alias, so tests can import site modules the way the site does.
    alias: { "~": fileURLToPath(new URL("./apps/site/app", import.meta.url)) },
  },
});
