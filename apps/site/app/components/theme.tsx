import { useSyncExternalStore } from "react";
import { MoonIcon, SunIcon } from "~/components/icons";

const THEME_KEY = "sk-theme";
export const HUE_CSS_KEY = "sk-hue-css";
export const HUE_ID_KEY = "sk-hue";

/** Runs before the first paint: applies the saved theme, light until one is chosen, so a page never flashes the wrong one. */
const script = `(() => {
  try {
    document.documentElement.classList.toggle("dark", localStorage.getItem("${THEME_KEY}") === "dark");
  } catch {}
})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}

/**
 * Applies the saved Hue before the first paint. It must come after the stylesheets in the head:
 * its rules have the same weight as the default tokens, so whichever comes later wins.
 */
const hueScript = `(() => {
  try {
    const hue = localStorage.getItem("${HUE_CSS_KEY}");
    if (!hue) return;
    const style = document.createElement("style");
    style.id = "sk-hue";
    style.textContent = hue;
    document.head.appendChild(style);
    // While developing, stylesheets are added by script after this runs, so move it last once they are in.
    addEventListener("load", () => document.head.appendChild(style));
  } catch {}
})();`;

export function HueScript() {
  return <script dangerouslySetInnerHTML={{ __html: hueScript }} />;
}

/** Sets the theme in one frame: transitions are paused so every surface switches together. */
function apply(dark: boolean) {
  const root = document.documentElement;
  if (root.classList.contains("dark") === dark) return;
  const pause = document.createElement("style");
  pause.textContent = "*,*::before,*::after{transition:none!important}";
  document.head.appendChild(pause);
  root.classList.toggle("dark", dark);
  void getComputedStyle(root).colorScheme;
  requestAnimationFrame(() => pause.remove());
}

/**
 * The class on <html> is the source of truth. The site is light until someone picks dark, and the
 * pick is saved, so later visits and other open tabs show the same theme.
 */
function subscribe(notify: () => void) {
  // Fires when another tab saves a choice. A null key means the storage was cleared.
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_KEY || e.key === null) apply(localStorage.getItem(THEME_KEY) === "dark");
  };
  const watch = new MutationObserver(notify);
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("storage", onStorage);
  return () => {
    watch.disconnect();
    window.removeEventListener("storage", onStorage);
  };
}

export function useTheme() {
  const dark = useSyncExternalStore(subscribe, () => document.documentElement.classList.contains("dark"), () => false);
  const toggle = () => {
    const next = !document.documentElement.classList.contains("dark");
    apply(next);
    try {
      localStorage.setItem(THEME_KEY, next ? "dark" : "light");
    } catch {
      // Storage can be blocked (private modes): the theme still switches for this visit.
    }
  };
  return { dark, toggle };
}

/** Both icons are drawn and CSS picks one, so the first paint is right before React runs. */
export function ThemeToggle() {
  const { dark, toggle } = useTheme();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Dark theme"
      aria-pressed={dark}
      className="inline-flex size-8 items-center justify-center rounded-lg text-sk-muted transition-colors duration-100 hover:bg-sk-hover hover:text-sk-ink active:bg-sk-press focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sk-ring"
    >
      <MoonIcon className="dark:hidden" />
      <SunIcon className="hidden dark:block" />
    </button>
  );
}
