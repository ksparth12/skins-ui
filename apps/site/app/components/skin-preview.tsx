import { Link } from "react-router";
import { Folds } from "~/components/folds";
import { DemoTrigger } from "~/components/playground";
import { demos, pairedButton } from "~/demos";
import { loaded, skinPath, type Entry, type Skin } from "~/lib/registry";
import { startOf } from "~/lib/usage";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sk-ring";
const edge = "pointer-events-none absolute inset-0 z-10 rounded-[inherit] ring-1 ring-black/10 ring-inset transition-shadow duration-100 group-hover:ring-black/20 dark:ring-white/[0.07] dark:group-hover:ring-white/15";

/** A skin drawn live with its starting values, the way its own page first shows it. */
export function SkinPreview({ entry, skin }: { entry: Entry; skin: Skin }) {
  const spec = entry.spec;
  const values = startOf(spec);
  const demo = demos[spec.name];
  const button = demo ? pairedButton(spec, skin) : undefined;
  const control = spec.children?.control ?? "none";
  const label = spec.children?.default ?? "";
  const { Component, parts } = loaded(skin);
  if (demo && button) return <>{demo.render({ parts, values, skin: skin.slug, Button: loaded(button).Component })}</>;
  return <Component {...values}>{control === "none" ? undefined : control === "trigger" ? <DemoTrigger>{label}</DemoTrigger> : label}</Component>;
}

/**
 * One skin in a list of skins: its name, its line, and the skin itself on a small stage.
 * The whole tile opens the skin: the name is the link and it stretches over the tile.
 * The stage is a picture here, so it takes no clicks or focus of its own.
 */
export function SkinTile({ entry, skin }: { entry: Entry; skin: Skin }) {
  const spec = entry.spec;
  const fill = spec.preview?.layout === "fill";
  const folds = skin.preview?.backdrop === "folds";
  const modeClass = skin.modes.length === 1 ? skin.modes[0] : "";
  const wide = demos[spec.name] || startOf(spec).fullWidth;
  return (
    // Each tile takes two rows of the list's grid, so names line up across a row and so do the stages.
    // A skin that fills its frame from edge to edge needs the whole row to show what it is.
    <li className={`group relative row-span-2 grid grid-rows-subgrid gap-y-3 ${fill && spec.name !== "background" ? "sm:col-span-2" : ""}`}>
      <div className="grid gap-0.5 px-1">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-[17px] font-medium">
            <Link to={skinPath(spec.name, skin.slug)} className={`rounded-sm transition-colors duration-100 group-hover:text-sk-muted after:absolute after:inset-0 after:z-20 after:rounded-[18px] ${focus}`}>
              {skin.title}
            </Link>
          </h2>
          <span className="truncate text-xs text-sk-muted">{skin.tags.join(", ")}</span>
        </div>
        <p className="text-sm text-pretty text-sk-muted">{skin.description}</p>
      </div>
      <div inert className={`relative isolate grid min-h-52 overflow-hidden rounded-[18px] ${modeClass} ${fill ? "" : "place-items-center px-6 py-10"} ${folds ? "" : "bg-site-stage"}`}>
        <span aria-hidden="true" className={edge} />
        {folds && <Folds />}
        <div className={fill ? "absolute inset-0" : wide ? "relative flex w-full justify-center" : "relative max-w-full"}>
          <SkinPreview entry={entry} skin={skin} />
        </div>
      </div>
    </li>
  );
}
