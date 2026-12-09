# Working in this repository

Skins UI is a set of React components, each drawn in many skins that share one props API. This file tells a coding agent what the repository does on its own and what it has to write by hand. `CONTRIBUTING.md` and `DESIGN.md` hold the full rules for skins; read them before drawing one.

## Layout

- `registry/<component>/component.json` is a component's shared API. `registry/<component>/<skin>/` holds one skin: `<component>-<skin>.tsx` and `meta.json`.
- `apps/site` is the docs site. Every public page is rendered to a static file at build time.
- `apps/site/app/mcp` is the MCP server at `/mcp`, served by the same Worker as the site.
- `packages/hue`, `packages/tokens` and `packages/checks` hold the colour maths, the token build and the repository rules.

## Commands

Run these from the repository root.

| Command | What it does |
| --- | --- |
| `pnpm dev` | The site at http://127.0.0.1:7000 |
| `pnpm check` | Repository rules: tokens only, no long dashes, no stray imports |
| `pnpm typecheck` | Types across every package |
| `pnpm test` | Unit tests |
| `pnpm build` | Tokens, registry files and the static site |
| `pnpm seo` | Reads every built page and fails on any search problem. Needs a build first. |

Before you call a change finished, run all of them in that order. CI runs the same list.

## What you never set up per page

Pages are made from the registry folders. When a skin or a component is added, all of this follows with no further work:

- Its pages: `/components/<component>` lists every skin of a component, and `/components/<component>/<skin>` is the skin's own page. `/components` lists every component.
- The sidebar entries, the breadcrumb, and the links between these pages.
- The title, meta description, canonical address, share tags and structured data of each page.
- The sitemap entry and its date, which is read from the history of the files the page is made from.
- The share image, drawn by `pnpm og` on deploy.
- The install files under `/r`.
- The MCP server's answers about it, and its entry in `/llms.txt`.

Do not add a route, a sitemap line, a title or a meta tag for a new skin or component. If a page needs one of those by hand, the generator is what should change: `apps/site/app/lib/seo.ts` for tags, `apps/site/app/lib/pages.ts` for the list pages, `apps/site/react-router.config.ts` for which pages are built.

## What you write by hand

The site only repeats what the registry says, so the words in these files are the words people see in search results. Write each one for its own item. Never fill them from a template.

### Adding a skin

In `meta.json`:

- `title`: the skin's name, such as `Glass`. The page title becomes "Glass modal for React and Tailwind CSS".
- `description`: one line, 80 characters at most, ending with a full stop. It says what this skin looks like and how it behaves, and no other skin may share it.
- `tags`, `modes` and `dependencies`, as `CONTRIBUTING.md` describes.

### Adding a component

In `component.json`:

- `title`: the name people use for it, in sentence case, such as `Segmented control`.
- `description`: one or two short sentences on what the component is for. It is the first line of the component's page and the start of its meta description, so it must stand on its own.
- `aliases`: other names people search for it by, in lower case, such as `["toggle"]` for a switch or `["dialog"]` for a modal. Add one only when it is a real, common name for the same thing. Leave the field out when there is none.
- `props`, `preview` and the rest of the shared API.

Then:

- If the component is built from parts, add its demo in `apps/site/app/demos` so the preview has something to draw.
- Restart `pnpm dev` once. A new component folder is picked up on restart; new skins inside an existing component appear live.

## Rules the build enforces

`pnpm seo` fails the build when a page breaks one of these, so fix the source, never the check:

- One `h1`, and it is the first heading on the page. Headings never skip a level. A skin that draws its own heading does so under the page's headings, not above them.
- A unique title of 60 characters or fewer and a unique description of 50 to 160 characters.
- A canonical address that matches the page, and share tags that match the title and description.
- Every image has alt text, and a size unless its frame sets one.
- Every internal link points at a page that exists. Link to the page itself, never to an address that redirects.
- Every page is in the sitemap and every sitemap entry is a page.

## Rules for code

- Skins use tokens only: no hex values and no built-in Tailwind colours. A skin imports nothing from the site, the router or another skin.
- A skin's code is fetched only by the pages that draw it. Site code reads names and descriptions from `registry` in `apps/site/app/lib/registry.ts`, and reaches a skin's component through `loadSkin` in a loader and `loaded` when drawing. Do not import a skin file directly into site code.
- No em or en dashes anywhere, in code, comments or copy. Use a comma, a colon, a full stop or parentheses.
- Sentence case, plain words and short sentences in everything a visitor reads.
