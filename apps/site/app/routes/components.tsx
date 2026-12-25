import { useId, useSyncExternalStore } from "react";
import { Link, useSearchParams } from "react-router";
import { AppShell } from "~/components/app-shell";
import { SkinThumb } from "~/components/skin-thumb";
import { TabPill } from "~/components/tab-pill";
import { SHELF, SHELVES_READY, loadFirstShelves } from "~/demos";
import { COMPONENTS_PATH, componentPath, componentsPage, sharedStyles } from "~/lib/pages";
import { registry, skinPath } from "~/lib/registry";
import { pageMeta, pageTitle } from "~/lib/seo";

const listed = registry.filter((e) => e.skins.length > 0);
const styles = sharedStyles();

/** The first shelves are drawn with the page; the rest fetch their skins as you scroll to them. */
const open = async () => {
  await loadFirstShelves();
  return null;
};
export const loader = () => open();
export const clientLoader = () => open();

export function meta() {
  const page = componentsPage();
  return pageMeta({
    title: pageTitle(page.name, page.kinds),
    name: page.name,
    description: page.description,
    path: COMPONENTS_PATH,
    imageAlt: `${page.name}: ${page.description}`,
    list: listed.map((e) => ({ name: e.spec.title, path: componentPath(e.spec.name) })),
  });
}

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sk-ring";

/** The style in the address (?style=glass). The page is drawn ahead of time without one, so the first render has none. */
function useStyle() {
  const [params] = useSearchParams();
  const inBrowser = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  return inBrowser ? styles.find((s) => s.slug === params.get("style")) : undefined;
}

/** One switch for the whole page. Each choice is a link, so a style can be shared or opened in a new tab. */
function StylePicker({ current }: { current: string }) {
  const id = useId();
  return (
    <nav aria-label="Style" className="-mx-5 mt-7 overflow-x-auto px-5 py-1 [scrollbar-width:none] lg:mx-0 lg:px-0">
      <ul className="flex w-max rounded-full bg-black/[0.05] p-[3px] dark:bg-white/[0.06]">
        {[{ slug: "", title: "All styles" }, ...styles].map((s) => {
          const on = s.slug === current;
          return (
            <li key={s.slug}>
              <Link
                to={s.slug ? `${COMPONENTS_PATH}?style=${s.slug}` : COMPONENTS_PATH}
                replace
                preventScrollReset
                aria-current={on ? "true" : undefined}
                className={`relative flex h-8 items-center rounded-full px-3.5 text-[13px] font-medium transition-colors duration-100 ${focus} ${on ? "text-sk-ink" : "text-sk-muted hover:text-sk-ink"}`}
              >
                {on && <TabPill group={id} round />}
                <span className="relative">{s.title}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Every component on its own row: what it is for, and the same component in its first few skins. */
function Shelves() {
  return (
    <ul className="mt-8 grid gap-10 xl:gap-6">
      {listed.map((entry, i) => {
        const { spec, skins } = entry;
        const link = `rounded-sm transition-colors duration-100 ${focus}`;
        return (
          <li key={spec.name} className="grid gap-x-8 gap-y-4 xl:grid-cols-[208px_minmax(0,1fr)]">
            <div className="flex flex-col items-start px-1 xl:py-3">
              <h2 className="text-xl font-medium">
                <Link to={componentPath(spec.name)} className={`${link} hover:text-sk-muted`}>
                  {spec.title}
                </Link>
              </h2>
              <p className="mt-1 text-sm text-pretty text-sk-muted">{spec.description}</p>
              <Link to={componentPath(spec.name)} className={`${link} mt-3 text-[13px] font-medium text-sk-link hover:text-sk-ink xl:mt-auto`}>
                See all {skins.length}
                <span className="sr-only"> {spec.title.toLowerCase()} skins</span>
              </Link>
            </div>
            <ul aria-label={`${spec.title} skins`} className="-mx-5 flex gap-3 overflow-x-auto px-5 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0">
              {skins.slice(0, SHELF).map((skin) => (
                <li key={skin.slug} className="group relative w-60 shrink-0 lg:w-auto">
                  <SkinThumb entry={entry} skin={skin} width={204} height={128} ready={i < SHELVES_READY} className="h-44" />
                  <Link to={skinPath(spec.name, skin.slug)} aria-label={`${skin.title} ${spec.title.toLowerCase()}`} className={`absolute inset-0 z-20 rounded-[18px] ${focus}`} />
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}

/** Every component that comes in one style, side by side. */
function Gallery({ style }: { style: { slug: string; title: string } }) {
  const tiles = listed.flatMap((entry) => {
    const skin = entry.skins.find((s) => s.title === style.title);
    return skin ? [{ entry, skin }] : [];
  });
  return (
    <>
      <ul key={style.slug} aria-label={`${style.title} skins`} className="mt-6 grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 xl:grid-cols-3">
        {tiles.map(({ entry, skin }) => (
          <li key={skin.name} className="group relative">
            <SkinThumb entry={entry} skin={skin} width={272} height={168} className="h-54" />
            <div className="mt-2.5 flex items-baseline justify-between gap-3 px-1">
              <h2 className="text-[15px] font-medium">
                <Link to={skinPath(entry.spec.name, skin.slug)} className={`rounded-sm after:absolute after:inset-0 after:z-20 after:rounded-[18px] ${focus}`}>
                  {entry.spec.title}
                </Link>
              </h2>
              <span className="text-[13px] text-sk-muted tabular-nums">
                {entry.skins.length} {entry.skins.length === 1 ? "skin" : "skins"}
              </span>
            </div>
          </li>
        ))}
      </ul>
      {tiles.length < listed.length && (
        <p className="mt-10 text-sm text-sk-muted">
          {tiles.length} of {listed.length} components come in {style.title} so far.
        </p>
      )}
    </>
  );
}

/** Every component, in a few of its skins. Picking a style shows them all in that one. */
export default function Components() {
  const page = componentsPage();
  const style = useStyle();
  return (
    <AppShell>
      <main className="mx-auto max-w-6xl px-5 pt-8 pb-16 lg:px-8 lg:pt-12">
        <h1 className="text-3xl/10 font-semibold sm:text-4xl/11">{page.name}</h1>
        <p className="mt-2 text-base text-pretty text-sk-muted">{page.lead}</p>
        <StylePicker current={style?.slug ?? ""} />
        {style ? <Gallery style={style} /> : <Shelves />}
      </main>
    </AppShell>
  );
}
