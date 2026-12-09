/**
 * The package that brings each font a skin names in its meta.json `fonts`. Installing a skin installs
 * the package and imports its stylesheet, which declares the font under the same family name the skin uses.
 */
export const FONT_PACKAGES: Readonly<Record<string, string>> = {
  "Geist Pixel": "@fontsource/geist-pixel",
};

/** The package for a font family. A font with no package fails the build, so a skin never ships without its font. */
export function fontPackage(family: string): string {
  const name = FONT_PACKAGES[family];
  if (!name) throw new Error(`No package brings the font "${family}". Add it to packages/tokens/fonts.ts.`);
  return name;
}

/** The at-rule that loads a font's stylesheet, without its closing semicolon, as registry items write CSS. */
export const fontImport = (family: string) => `@import "${fontPackage(family)}"`;
