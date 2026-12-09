/**
 * Reads the colour a person asks for, in any common CSS form, into one Hue can build from.
 * Hue itself reads OKLCH and hex; this adds presets, the CSS colour names, rgb() and hsl(), and
 * drops any alpha, since a brand colour is always opaque.
 */
import { presets, type Preset } from "@skins/hue";

export interface ReadColour {
  /** What Hue is given: an `oklch(...)` string or a six digit hex. */
  colour: string;
  /** How the input was read. */
  kind: "preset" | "hex" | "rgb" | "hsl" | "oklch" | "name";
  /** The preset, when the input named one. */
  preset?: Preset;
  /** Anything changed on the way in, such as a dropped alpha. */
  notes: string[];
}

/** The CSS Color 4 named colours, as `name:rrggbb`. */
const NAMES = new Map(
  `
  aliceblue:f0f8ff antiquewhite:faebd7 aqua:00ffff aquamarine:7fffd4 azure:f0ffff beige:f5f5dc bisque:ffe4c4
  black:000000 blanchedalmond:ffebcd blue:0000ff blueviolet:8a2be2 brown:a52a2a burlywood:deb887 cadetblue:5f9ea0
  chartreuse:7fff00 chocolate:d2691e coral:ff7f50 cornflowerblue:6495ed cornsilk:fff8dc crimson:dc143c cyan:00ffff
  darkblue:00008b darkcyan:008b8b darkgoldenrod:b8860b darkgray:a9a9a9 darkgreen:006400 darkgrey:a9a9a9
  darkkhaki:bdb76b darkmagenta:8b008b darkolivegreen:556b2f darkorange:ff8c00 darkorchid:9932cc darkred:8b0000
  darksalmon:e9967a darkseagreen:8fbc8f darkslateblue:483d8b darkslategray:2f4f4f darkslategrey:2f4f4f
  darkturquoise:00ced1 darkviolet:9400d3 deeppink:ff1493 deepskyblue:00bfff dimgray:696969 dimgrey:696969
  dodgerblue:1e90ff firebrick:b22222 floralwhite:fffaf0 forestgreen:228b22 fuchsia:ff00ff gainsboro:dcdcdc
  ghostwhite:f8f8ff gold:ffd700 goldenrod:daa520 gray:808080 green:008000 greenyellow:adff2f grey:808080
  honeydew:f0fff0 hotpink:ff69b4 indianred:cd5c5c indigo:4b0082 ivory:fffff0 khaki:f0e68c lavender:e6e6fa
  lavenderblush:fff0f5 lawngreen:7cfc00 lemonchiffon:fffacd lightblue:add8e6 lightcoral:f08080 lightcyan:e0ffff
  lightgoldenrodyellow:fafad2 lightgray:d3d3d3 lightgreen:90ee90 lightgrey:d3d3d3 lightpink:ffb6c1 lightsalmon:ffa07a
  lightseagreen:20b2aa lightskyblue:87cefa lightslategray:778899 lightslategrey:778899 lightsteelblue:b0c4de
  lightyellow:ffffe0 lime:00ff00 limegreen:32cd32 linen:faf0e6 magenta:ff00ff maroon:800000 mediumaquamarine:66cdaa
  mediumblue:0000cd mediumorchid:ba55d3 mediumpurple:9370db mediumseagreen:3cb371 mediumslateblue:7b68ee
  mediumspringgreen:00fa9a mediumturquoise:48d1cc mediumvioletred:c71585 midnightblue:191970 mintcream:f5fffa
  mistyrose:ffe4e1 moccasin:ffe4b5 navajowhite:ffdead navy:000080 oldlace:fdf5e6 olive:808000 olivedrab:6b8e23
  orange:ffa500 orangered:ff4500 orchid:da70d6 palegoldenrod:eee8aa palegreen:98fb98 paleturquoise:afeeee
  palevioletred:db7093 papayawhip:ffefd5 peachpuff:ffdab9 peru:cd853f pink:ffc0cb plum:dda0dd powderblue:b0e0e6
  purple:800080 rebeccapurple:663399 red:ff0000 rosybrown:bc8f8f royalblue:4169e1 saddlebrown:8b4513 salmon:fa8072
  sandybrown:f4a460 seagreen:2e8b57 seashell:fff5ee sienna:a0522d silver:c0c0c0 skyblue:87ceeb slateblue:6a5acd
  slategray:708090 slategrey:708090 snow:fffafa springgreen:00ff7f steelblue:4682b4 tan:d2b48c teal:008080
  thistle:d8bfd8 tomato:ff6347 turquoise:40e0d0 violet:ee82ee wheat:f5deb3 white:ffffff whitesmoke:f5f5f5
  yellow:ffff00 yellowgreen:9acd32
`
    .trim()
    .split(/\s+/)
    .map((pair) => pair.split(":") as [string, string]),
);

const NUMBER = String.raw`[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?`;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const hex2 = (v: number) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0");
const toHex = (r: number, g: number, b: number) => `#${hex2(r)}${hex2(g)}${hex2(b)}`;

/** The arguments of a CSS colour function, with commas or spaces and an optional `/ alpha`. */
function args(body: string): { values: string[]; alpha?: string } | null {
  const [main = "", alpha, extra] = body.split("/").map((s) => s.trim());
  if (extra !== undefined) return null;
  const values = main.split(/\s*,\s*|\s+/).filter(Boolean);
  if (values.length === 4 && alpha === undefined && main.includes(",")) return { values: values.slice(0, 3), alpha: values[3] };
  return values.length === 3 ? { values, alpha } : null;
}

/** A number, or a percentage of `whole`. `none` reads as zero, as CSS does. */
function amount(token: string, whole: number): number | null {
  if (token === "none") return 0;
  const m = new RegExp(`^(${NUMBER})(%?)$`).exec(token);
  if (!m) return null;
  const n = Number(m[1]);
  if (!Number.isFinite(n)) return null;
  return m[2] ? (n / 100) * whole : n;
}

/** An angle in degrees: plain numbers and deg, grad, rad or turn. */
function angle(token: string): number | null {
  if (token === "none") return 0;
  const m = new RegExp(`^(${NUMBER})(deg|grad|rad|turn)?$`).exec(token);
  if (!m) return null;
  const n = Number(m[1]);
  if (!Number.isFinite(n)) return null;
  const deg = m[2] === "turn" ? n * 360 : m[2] === "rad" ? (n * 180) / Math.PI : m[2] === "grad" ? n * 0.9 : n;
  return ((deg % 360) + 360) % 360;
}

function opaque(alpha: string | undefined, notes: string[]) {
  if (alpha === undefined) return;
  const a = amount(alpha, 1);
  if (a === null || a < 1) notes.push("The alpha was dropped: a skin colour is always opaque.");
}

function hsl(h: number, s: number, l: number) {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return toHex(f(0) * 255, f(8) * 255, f(4) * 255);
}

/** Reads a colour, or explains why it can't. */
export function readColour(input: string): ReadColour | { error: string } {
  const value = input.trim().toLowerCase();
  const notes: string[] = [];

  const preset = presets.find((p) => p.id === value || p.name.toLowerCase() === value);
  if (preset) {
    if (NAMES.has(value)) notes.push(`"${value}" is read as the ${preset.name} preset. Pass a hex value for the plain CSS colour.`);
    return { colour: preset.color, kind: "preset", preset, notes };
  }

  const hex = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(value)?.[1];
  if (hex) {
    const full = hex.length <= 4 ? [...hex].map((c) => c + c).join("") : hex;
    if (full.length === 8 && full.slice(6) !== "ff") notes.push("The alpha was dropped: a skin colour is always opaque.");
    return { colour: `#${full.slice(0, 6)}`, kind: "hex", notes };
  }

  const fn = /^(rgba?|hsla?|oklch)\((.*)\)$/.exec(value);
  if (fn) {
    const [, name = "", body = ""] = fn;
    const parsed = args(body);
    if (parsed) {
      const [a = "", b = "", c = ""] = parsed.values;
      if (name.startsWith("rgb")) {
        const [r, g, bl] = [amount(a, 255), amount(b, 255), amount(c, 255)];
        if (r !== null && g !== null && bl !== null) {
          opaque(parsed.alpha, notes);
          return { colour: toHex(r, g, bl), kind: "rgb", notes };
        }
      } else if (name.startsWith("hsl")) {
        const [h, s, l] = [angle(a), amount(b, 1), amount(c, 1)];
        // Saturation and lightness are percentages in CSS; plain numbers there mean the same scale.
        const unit = (v: number, token: string) => clamp(token.endsWith("%") ? v : v / 100, 0, 1);
        if (h !== null && s !== null && l !== null) {
          opaque(parsed.alpha, notes);
          return { colour: hsl(h, unit(s, b), unit(l, c)), kind: "hsl", notes };
        }
      } else {
        const [l, ch, h] = [amount(a, 1), amount(b, 0.4), angle(c)];
        if (l !== null && ch !== null && h !== null) {
          opaque(parsed.alpha, notes);
          const L = clamp(l, 0, 1);
          // 0.4 is 100% chroma in CSS, already past every screen's gamut.
          const C = clamp(ch, 0, 0.4);
          if (L !== l || C !== ch) notes.push("The lightness or chroma was out of range and was brought back into it.");
          return { colour: `oklch(${+L.toFixed(4)} ${+C.toFixed(4)} ${+h.toFixed(2)})`, kind: "oklch", notes };
        }
      }
    }
    return { error: `Could not read ${input} as a colour.` };
  }

  const named = NAMES.get(value.replace(/\s+/g, ""));
  if (named) return { colour: `#${named}`, kind: "name", notes };

  return { error: `Could not read ${input} as a colour.` };
}

/** What the tools say when a colour can't be read. */
export const COLOUR_FORMATS = `Use a preset (${presets.map((p) => p.id).join(", ")}), a hex value such as #0f766e, rgb(), hsl(), oklch() or a CSS colour name.`;
