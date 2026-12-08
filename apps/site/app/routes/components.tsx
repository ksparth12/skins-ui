import { Link } from "react-router";
import { AppShell } from "~/components/app-shell";
import { COMPONENTS_PATH, alsoCalled, componentPath, componentsPage } from "~/lib/pages";
import { registry } from "~/lib/registry";
import { pageMeta, pageTitle } from "~/lib/seo";

const listed = () => registry.filter((e) => e.skins.length > 0);

export function meta() {
  const page = componentsPage();
  return pageMeta({
    title: pageTitle(page.name, page.kinds),
    name: page.name,
    description: page.description,
    path: COMPONENTS_PATH,
    imageAlt: `${page.name}: ${page.description}`,
    list: listed().map((e) => ({ name: e.spec.title, path: componentPath(e.spec.name) })),
  });
}

/** Every component: its name, what it is for, and how many skins it comes in. */
export default function Components() {
  const page = componentsPage();
  return (
    <AppShell>
      <main className="mx-auto max-w-3xl px-5 pt-8 pb-16 lg:px-8 lg:pt-12">
        <h1 className="text-3xl/10 font-semibold sm:text-4xl/11">{page.name}</h1>
        <p className="mt-2 text-base text-pretty text-sk-muted">{page.lead}</p>
        <ul className="mt-8 grid grid-cols-1 gap-x-3 gap-y-1 sm:grid-cols-2">
          {listed().map((e) => {
            const also = alsoCalled(e);
            return (
              <li key={e.spec.name}>
                <Link
                  to={componentPath(e.spec.name)}
                  className="grid h-full content-start gap-1 rounded-[14px] px-4 py-3.5 transition-colors duration-100 hover:bg-sk-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sk-ring"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="text-[17px] font-medium">{e.spec.title}</h2>
                    <span className="text-xs text-sk-muted tabular-nums">
                      {e.skins.length} {e.skins.length === 1 ? "skin" : "skins"}
                    </span>
                  </div>
                  <p className="text-sm text-pretty text-sk-muted">
                    {e.spec.description}
                    {also && ` ${also}`}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      </main>
    </AppShell>
  );
}
