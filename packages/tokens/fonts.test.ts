import { describe, expect, test } from "vitest";
import { fontImport, fontPackage, fontsNamed } from "./fonts.ts";

describe("fonts", () => {
  test("maps a family to its package and import", () => {
    expect(fontPackage("Geist Pixel")).toBe("@fontsource/geist-pixel");
    expect(fontImport("Geist Pixel")).toBe('@import "@fontsource/geist-pixel"');
  });

  test("fails on a font with no package", () => {
    expect(() => fontPackage("Comic Sans")).toThrow(/No package brings the font "Comic Sans"/);
  });

  test("finds a family written with spaces or as a Tailwind class", () => {
    expect(fontsNamed('className="font-[Geist_Pixel]"')).toEqual(["Geist Pixel"]);
    expect(fontsNamed("fontFamily: 'Geist Pixel'")).toEqual(["Geist Pixel"]);
    expect(fontsNamed('className="font-mono"')).toEqual([]);
  });
});
