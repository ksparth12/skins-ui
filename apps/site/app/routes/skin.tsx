import { Link, data } from "react-router";
import type { Route } from "./+types/skin";
import { Playground } from "~/components/playground";
import { loadSkinPage } from "~/demos";
import { AppShell } from "~/components/app-shell";
import { ChevronIcon } from "~/components/icons";
import { COMPONENTS_PATH, componentPath, componentsPage } from "~/lib/pages";
import { findEntry, skinPath } from "~/lib/registry";
import { hiddenMeta, pageMeta, pageTitle } from "~/lib/seo";

/** Finds the page's skin and fetches its code, so the page draws in one go. */
async function open(params: { component?: string; skin?: string }) {
  const entry = findEntry(params.component);
  const skin = entry?.skins.find((s) => s.slug === params.skin);
  if (!entry || !skin) throw data(null, { status: 404 });
  await loadSkinPage(entry.spec, skin);
  return { component: entry.spec.name, skin: skin.slug };
}

export const loader = ({ params }: Route.LoaderArgs) => open(params);

/** Moving between skins in the browser needs nothing from the server: the catalogue is already there, and the skin's code is one file. */
export const clientLoader = ({ params }: Route.ClientLoaderArgs) => open(params);

export function meta({ loaderData }: Route.MetaArgs) {
  const entry = findEntry(loaderData?.component);
  const skin = entry?.skins.find((s) => s.slug === loaderData?.skin);
  if (!entry || !skin) return hiddenMeta("Page not found · Skins UI");
  const kind = entry.spec.title.toLowerCase();
  const name = `${skin.title} ${kind}`;
  const count = entry.skins.length;
  return pageMeta({
    title: pageTitle(name, ["for React and Tailwind CSS", "for React and Tailwind", "for React"]),
    name,
    // The skin's own line, then what a searcher needs to know about where it comes from.
    description: `${skin.description} One of ${count} ${kind} skins for React and Tailwind CSS with the same props.`,
    path: skinPath(entry.spec.name, skin.slug),
    imageAlt: `The ${name}, drawn live on a dark stage.`,
    trail: [
      { name: componentsPage().name, path: COMPONENTS_PATH },
      { name: entry.spec.title, path: componentPath(entry.spec.name) },
    ],
  });
}

const crumb = "rounded-sm transition-colors duration-100 hover:text-sk-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sk-ring";

export default function SkinPage({ loaderData }: Route.ComponentProps) {
  const entry = findEntry(loaderData.component)!;
  const skin = entry.skins.find((s) => s.slug === loaderData.skin)!;

  return (
    <AppShell component={entry.spec.name} skin={skin.slug}>
      <main className="mx-auto max-w-4xl px-5 pt-8 pb-16 lg:px-8 lg:pt-12">
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-1.5 text-[13px] text-sk-muted">
            <li>
              <Link to={COMPONENTS_PATH} className={crumb}>Components</Link>
            </li>
            <li aria-hidden="true"><ChevronIcon className="size-3" /></li>
            <li>
              <Link to={componentPath(entry.spec.name)} className={crumb}>{entry.spec.title}</Link>
            </li>
            <li aria-hidden="true"><ChevronIcon className="size-3" /></li>
            <li aria-current="page" className="text-sk-ink">{skin.title}</li>
          </ol>
        </nav>
        <h1 className="mt-3 text-3xl/10 font-semibold sm:text-4xl/11">
          {skin.title} {entry.spec.title.toLowerCase()}
        </h1>
        <p className="mt-2 text-base text-pretty text-sk-muted">{skin.description}</p>
        <div className="mt-10">
          <Playground key={skin.name} spec={entry.spec} skin={skin} />
        </div>
      </main>
    </AppShell>
  );
}
