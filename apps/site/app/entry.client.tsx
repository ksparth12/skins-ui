import { StrictMode, startTransition } from "react";
import { hydrateRoot } from "react-dom/client";
import { HydratedRouter } from "react-router/dom";
import { loadComponentPage, loadFirstShelves, loadSkinPage } from "~/demos";
import { findEntry, loadAllSkins } from "~/lib/registry";

/**
 * The page arrives already drawn. Before React takes it over, the code of the skins it shows is fetched,
 * so the first render in the browser matches what the server sent.
 */
async function prepare(pathname: string) {
  if (import.meta.env.DEV && pathname.startsWith("/dev/")) return loadAllSkins();
  const [, section, component, slug] = pathname.replace(/\/$/, "").split("/");
  const entry = section === "components" ? findEntry(component) : undefined;
  const skin = entry?.skins.find((s) => s.slug === slug);
  if (entry && skin) await loadSkinPage(entry.spec, skin);
  else if (entry && !slug) await loadComponentPage(entry);
  else if (section === "components" && !component) await loadFirstShelves();
}

// A fetch that fails is left to the page, which shows its own error.
prepare(window.location.pathname)
  .catch(() => {})
  .then(() =>
    startTransition(() => {
      hydrateRoot(
        document,
        <StrictMode>
          <HydratedRouter />
        </StrictMode>,
      );
    }),
  );
