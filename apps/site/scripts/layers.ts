#!/usr/bin/env node
/**
 * Writes app/lib/layers.json: the open markup of every modal, toast, tooltip, menu and popover skin.
 * They only exist while open, in a layer over the whole page, so the components page can't draw them in
 * a small tile. Here each one is opened on its own page and its markup kept. It holds classes and tokens
 * only, so a tile still follows the Hue and the theme.
 */
import { readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium, type Browser } from "playwright-core";
import { ORIGIN, startServer, stop } from "./dev-server.ts";

const registry = fileURLToPath(new URL("../../../registry/", import.meta.url));
const out = fileURLToPath(new URL("../app/lib/layers.json", import.meta.url));
const WORKERS = 4;

/** Where each component's open layer is found. */
const LAYERS: Record<string, string> = {
  "dropdown-menu": "[data-base-ui-portal] [role=menu]",
  modal: "[role=dialog], [role=alertdialog]",
  popover: "[data-base-ui-portal] [role=dialog]",
  toast: "[data-base-ui-portal] [style*='--toast-index']",
  tooltip: "[data-base-ui-portal] [data-side] > *",
};

interface Layer {
  html: string;
  width: number;
  height: number;
}

const skins = Object.keys(LAYERS).flatMap((component) =>
  readdirSync(`${registry}${component}`, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => ({ component, slug: d.name })),
);

async function open(browser: Browser, queue: typeof skins, layers: Record<string, Layer>) {
  const page = await browser.newPage({ viewport: { width: 1470, height: 900 } });
  for (let skin = queue.shift(); skin; skin = queue.shift()) {
    const { component, slug } = skin;
    await page.goto(`${ORIGIN}/components/${component}/${slug}`, { waitUntil: "networkidle" });
    // The first button on the stage opens it.
    const trigger = page.locator("[data-stage] button").first();
    const layer = page.locator(LAYERS[component]!).first();
    // The page is drawn before it can be used, so a press that did nothing is tried again.
    for (let tries = 0; !(await layer.isVisible()); tries++) {
      if (tries === 15) throw new Error(`${component}-${slug} did not open.`);
      await page.mouse.move(1, 1);
      if (component === "tooltip") await trigger.hover();
      else await trigger.click();
      await page.waitForTimeout(900);
    }
    await page.waitForTimeout(1200);
    layers[`${component}-${slug}`] = await layer.evaluate((el) => {
      const { width, height } = el.getBoundingClientRect();
      const copy = el.cloneNode(true) as Element;
      // It becomes a picture, so everything that made it a live layer goes.
      for (const node of [copy, ...copy.querySelectorAll("*")])
        for (const { name } of [...node.attributes]) if (/^(id|role|tabindex|aria-(?!hidden)|data-(starting|ending|base))/.test(name)) node.removeAttribute(name);
      return { html: copy.outerHTML, width: Math.round(width), height: Math.round(height) };
    });
  }
  await page.close();
}

const server = await startServer();
try {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const layers: Record<string, Layer> = {};
    const queue = [...skins];
    await Promise.all(Array.from({ length: WORKERS }, () => open(browser, queue, layers)));
    const sorted = Object.fromEntries(Object.entries(layers).sort(([a], [b]) => a.localeCompare(b)));
    writeFileSync(out, `${JSON.stringify(sorted, null, 2)}\n`);
    process.stdout.write(`Wrote ${skins.length} open layers to app/lib/layers.json.\n`);
  } finally {
    await browser.close();
  }
} finally {
  stop(server);
}
