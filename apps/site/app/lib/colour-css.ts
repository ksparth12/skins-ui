import { createHue, toCss } from "@skins/hue";

/**
 * The CSS that sets one colour for every skin, in light and dark, to paste after the tokens. Only the
 * colour tokens are in it, so greys and status colours keep their meaning.
 */
export const colourCss = (colour: string) => toCss(createHue(colour), { neutrals: false, light: ':root, .light, [data-theme="light"]' });
