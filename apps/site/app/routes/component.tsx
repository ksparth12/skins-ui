import { Link, data } from "react-router";
import type { Route } from "./+types/component";
import { AppShell } from "~/components/app-shell";
import { ChevronIcon } from "~/components/icons";
import { SkinTile } from "~/components/skin-preview";
import { loadComponentPage } from "~/demos";
import { COMPONENTS_PATH, alsoCalled, componentPage, componentPath, componentsPage } from "~/lib/pages";
import { findEntry, skinPath } from "~/lib/registry";
import { hiddenMeta, pageMeta, pageTitle } from "~/lib/seo";

/** Finds the component and fetches the code of its skins, so the page draws them all in one go. */
async function open(params: { component?: string }) {
  const entry = findEntry(params.component);
  if (!entry || entry.skins.length === 0) throw data(null, { status: 404 });
  await loadComponentPage(entry);
  return { component: entry.spec.name };
}

export const loader = ({ params }: Route.LoaderArgs) => open(params);
export const clientLoader = ({ params }: Route.ClientLoaderArgs) => open(params);

export function meta({ loaderData }: Route.MetaArgs) {
  const entry = findEntry(loaderData?.component);
  if (!entry) return hiddenMeta("Page not found · Skins UI");
  const page = componentPage(entry);
  return pageMeta({
    title: pageTitle(page.search, page.kinds),
    name: page.name,
    description: page.description,
    path: componentPath(entry.spec.name),
    imageAlt: `${page.name}: ${entry.spec.description}`,
    trail: [{ name: componentsPage().name, path: COMPONENTS_PATH }],
    list: entry.skins.map((skin) => ({ name: `${skin.title} ${entry.spec.title.toLowerCase()}`, path: skinPath(entry.spec.name, skin.slug) })),
  });
}

const crumb = "rounded-sm transition-colors duration-100 hover:text-sk-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sk-ring";

export default function ComponentPage({ loaderData }: Route.ComponentProps) {
  const entry = findEntry(loaderData.component)!;
  const also = alsoCalled(entry);
  return (
    <AppShell component={entry.spec.name}>
      <main className="mx-auto max-w-4xl px-5 pt-8 pb-16 lg:px-8 lg:pt-12">
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-1.5 text-[13px] text-sk-muted">
            <li>
              <Link to={COMPONENTS_PATH} className={crumb}>Components</Link>
            </li>
            <li aria-hidden="true"><ChevronIcon className="size-3" /></li>
            <li aria-current="page" className="text-sk-ink">{entry.spec.title}</li>
          </ol>
        </nav>
        <h1 className="mt-3 text-3xl/10 font-semibold sm:text-4xl/11">{entry.spec.title}</h1>
        <p className="mt-2 text-base text-pretty text-sk-muted">
          {entry.spec.description}
          {also && ` ${also}`}
        </p>
        {/* A keyed list, so moving to another component draws its skins fresh. */}
        <ul key={entry.spec.name} aria-label={`${entry.spec.title} skins`} className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2">
          {entry.skins.map((skin) => (
            <SkinTile key={skin.slug} entry={entry} skin={skin} />
          ))}
        </ul>
      </main>
    </AppShell>
  );
}
