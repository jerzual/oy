import { flavors, type ColorName, type FlavorName } from "@catppuccin/palette";

/**
 * Game graphics palette: the catppuccin flavor colors, plus darker "ramp" steps of
 * each accent (catppuccin accents are all light pastels, sprites need dark tones for
 * shading, dirt, pants…), plus pure `white` and `black`, the same in every flavor.
 *
 * Ramps are made like the UI "lip" shade (`color-mix(… 65%, black)` in
 * src/theme/semantic-tokens.ts): the accent mixed with black, so shading keeps the
 * same direction in light and dark flavors.
 *
 * - sprites pick colors by name, e.g. `gameColor("green-dark", flavor)`.
 * - colors of the reference images (docs/inspiration) can be mapped to the closest
 *   palette name with `fromReference(hex)`.
 *
 * @see docs/inspiration/catppuccin-mocha/README.md
 */

/** The 14 catppuccin accents, the only colors that get ramps. */
export const ACCENTS = [
	"rosewater",
	"flamingo",
	"pink",
	"mauve",
	"red",
	"maroon",
	"peach",
	"yellow",
	"green",
	"teal",
	"sky",
	"sapphire",
	"blue",
	"lavender",
] as const satisfies readonly ColorName[];
export type Accent = (typeof ACCENTS)[number];

/** Ramp steps: share of the accent kept when mixed with black. */
export const RAMPS = { dark: 0.65, deep: 0.4 } as const;
export type Ramp = keyof typeof RAMPS;

/** Pure white and black, the same in every flavor (glasses, sunglasses…). */
export const ABSOLUTES = { white: 0xffffff, black: 0x000000 } as const;
export type Absolute = keyof typeof ABSOLUTES;

export type GameColorName = ColorName | `${Accent}-${Ramp}` | Absolute;

/** Flavor used when none is given, same as the UI default. */
export const DEFAULT_FLAVOR: FlavorName = "mocha";

/** Flavor used to map the reference colors to names, so the names stay the same in every flavor. */
const REFERENCE_FLAVOR: FlavorName = "mocha";

type Rgb = readonly [r: number, g: number, b: number];

const toInt = ([r, g, b]: Rgb) => (r << 16) | (g << 8) | b;
const fromInt = (hex: number): Rgb => [(hex >> 16) & 0xff, (hex >> 8) & 0xff, hex & 0xff];

const palettes = new Map<FlavorName, ReadonlyMap<GameColorName, number>>();

/** All game colors of a flavor, name → 0xRRGGBB. */
export function gamePalette(
	flavor: FlavorName = DEFAULT_FLAVOR,
): ReadonlyMap<GameColorName, number> {
	let palette = palettes.get(flavor);
	if (palette) return palette;
	const entries = new Map<GameColorName, number>();
	for (const [name, color] of flavors[flavor].colorEntries) {
		entries.set(name, toInt([color.rgb.r, color.rgb.g, color.rgb.b]));
	}
	for (const [name, hex] of Object.entries(ABSOLUTES) as [Absolute, number][]) {
		entries.set(name, hex);
	}
	for (const accent of ACCENTS) {
		const { r, g, b } = flavors[flavor].colors[accent].rgb;
		for (const [ramp, keep] of Object.entries(RAMPS) as [Ramp, number][]) {
			const mix = (v: number) => Math.round(v * keep);
			entries.set(`${accent}-${ramp}`, toInt([mix(r), mix(g), mix(b)]));
		}
	}
	palette = entries;
	palettes.set(flavor, palette);
	return palette;
}

/** A game color as 0xRRGGBB, for three.js. */
export function gameColor(name: GameColorName, flavor: FlavorName = DEFAULT_FLAVOR): number {
	const hex = gamePalette(flavor).get(name);
	if (hex === undefined) throw new Error(`unknown game color: ${name}`);
	return hex;
}

/** A game color as a css `#rrggbb` string, for canvas painting. */
export function gameColorCss(name: GameColorName, flavor: FlavorName = DEFAULT_FLAVOR): string {
	return `#${gameColor(name, flavor).toString(16).padStart(6, "0")}`;
}

type Lab = readonly [l: number, a: number, b: number];

/** sRGB → OKLab, distances in OKLab are close to perceived differences. */
function oklab([r, g, b]: Rgb): Lab {
	const lin = (v: number) => {
		const c = v / 255;
		return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	};
	const [lr, lg, lb] = [lin(r), lin(g), lin(b)];
	const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
	const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
	const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
	return [
		0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
		1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
		0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
	];
}

/** Closest game color name (OKLab distance) to any 0xRRGGBB value. */
export function nearestGameColor(hex: number, flavor: FlavorName = DEFAULT_FLAVOR): GameColorName {
	const [l, a, b] = oklab(fromInt(hex));
	let best: GameColorName = "crust";
	let bestDistance = Infinity;
	for (const [name, value] of gamePalette(flavor)) {
		const [pl, pa, pb] = oklab(fromInt(value));
		const distance = (pl - l) ** 2 + (pa - a) ** 2 + (pb - b) ** 2;
		if (distance < bestDistance) {
			bestDistance = distance;
			best = name;
		}
	}
	return best;
}

const referenceNames = new Map<number, GameColorName>();

/**
 * Maps a color of the reference sheets (the colors the existing sprites are drawn
 * with) to a game color name. Pure black is the background: `crust`. The mapping is
 * computed against mocha, then the name resolves in any flavor.
 */
export function fromReference(hex: number): GameColorName {
	let name = referenceNames.get(hex);
	if (name) return name;
	name = hex === 0x000000 ? "crust" : nearestGameColor(hex, REFERENCE_FLAVOR);
	referenceNames.set(hex, name);
	return name;
}
