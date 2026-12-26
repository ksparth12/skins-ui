import { cloudflare } from "@cloudflare/vite-plugin";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";

// Pre-bundle every Base UI part and Motion for the browser and the Worker, so a skin that uses a new part
// never makes the dev server re-bundle mid-request.
const prebundle = [
  "motion/react",
  "sugar-high",
  "@phosphor-icons/react/ssr",
  ...["accordion", "avatar", "button", "checkbox", "dialog", "field", "input", "menu", "popover", "progress", "radio", "radio-group", "select", "slider", "switch", "tabs", "toast", "toggle", "toggle-group", "tooltip"].map((name) => `@base-ui/react/${name}`),
];

/**
 * The registry lives outside this app, where Vite does not look by default. Watching it means a new
 * skin folder shows up, and a skin's new classes reach the stylesheet, without restarting the server.
 */
const registry = fileURLToPath(new URL("../../registry", import.meta.url));
const repo = fileURLToPath(new URL("../..", import.meta.url));
function watchRegistry(): Plugin {
  return {
    name: "skins:watch-registry",
    configureServer(server) {
      server.watcher.add(registry);
    },
  };
}

/**
 * The day each page's own content last changed, read from the history of the files it is made from:
 * a skin's folder and its component's shared props, a docs page's file, the home page's file.
 * A page that lists skins or components takes the newest date among what it lists.
 * One pass over the history covers every page. A page with no history yet, or a copy of the
 * repository without its full history, gets no date, because a wrong date is worse than none.
 */
function pageDates(): Plugin {
  const id = "virtual:page-dates";
  const read = (): Record<string, string> => {
    try {
      // Days are read in UTC, so a change made after midnight in a later time zone is never dated a day ahead.
      const git = (args: string[]) => execFileSync("git", args, { cwd: repo, encoding: "utf8", maxBuffer: 256 * 1024 * 1024, env: { ...process.env, TZ: "UTC" } });
      if (git(["rev-parse", "--is-shallow-repository"]).trim() === "true") return {};
      const newest = new Map<string, string>();
      let day = "";
      for (const line of git(["log", "--format=@%cd", "--date=format-local:%Y-%m-%d", "--name-only", "--", "registry", "apps/site/app/routes"]).split("\n")) {
        if (line.startsWith("@")) day = line.slice(1);
        else if (line && !newest.has(line)) newest.set(line, day);
      }
      const dates: Record<string, string> = {};
      const shared = new Map<string, string>();
      const keep = (page: string, date: string) => {
        if (!dates[page] || date > dates[page]) dates[page] = date;
      };
      for (const [file, date] of newest) {
        const skin = /^registry\/([^/]+)\/([^/]+)\/[^/]+$/.exec(file);
        const spec = /^registry\/([^/]+)\/component\.json$/.exec(file);
        const doc = /^apps\/site\/app\/routes\/docs\/([^/]+)\.tsx$/.exec(file);
        if (skin) keep(`/components/${skin[1]}/${skin[2]}`, date);
        else if (spec) shared.set(spec[1]!, date);
        else if (doc) keep(doc[1] === "introduction" ? "/docs" : `/docs/${doc[1]}`, date);
        else if (file === "apps/site/app/routes/home.tsx") keep("/", date);
      }
      for (const page of Object.keys(dates)) {
        if (!page.startsWith("/components/")) continue;
        const component = page.split("/")[2]!;
        const date = shared.get(component);
        if (date) keep(page, date);
        // A component's page changes when any of its skins does, and the list of components when any component does.
        keep(`/components/${component}`, dates[page]!);
        keep("/components", dates[page]!);
      }
      return dates;
    } catch {
      return {};
    }
  };
  return {
    name: "skins:page-dates",
    resolveId: (source) => (source === id ? `\0${id}` : undefined),
    load: (source) => (source === `\0${id}` ? `export default ${JSON.stringify(read())};` : undefined),
  };
}

export default defineConfig({
  plugins: [watchRegistry(), pageDates(), cloudflare({ viteEnvironment: { name: "ssr" } }), tailwindcss(), reactRouter()],
  server: {
    host: "127.0.0.1",
    port: 7000,
    strictPort: true,
  },
  resolve: {
    tsconfigPaths: true,
    dedupe: ["react", "react-dom", "@base-ui/react", "motion"],
  },
  optimizeDeps: {
    include: prebundle,
  },
  environments: {
    ssr: {
      optimizeDeps: { include: prebundle },
    },
  },
});
