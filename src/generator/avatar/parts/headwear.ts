import type { PixelGrid } from "../PixelGrid";
import type { AvatarTraits, Headwear } from "../traits";

/**
 * Headwear templates, full rows from y = 0: `b` = base color, `o` = other color
 * (cap highlight, top hat plume). The brim sticks out on the face side (left), on row 3.
 */
// prettier-ignore
const HEADWEAR: Record<Exclude<Headwear, "none">, readonly string[]> = {
	cap: [
		"................",
		"......bbbbbb....",
		"......ooobbb....",
		"....bbbbbbbb....",
	],
	topHat: [
		"................",
		".........bbb....",
		"........oobbb...",
		"....bbbbbbbbb...",
	],
};

export function drawHeadwear(grid: PixelGrid, { headwear, headwearColor }: AvatarTraits): void {
	if (headwear === "none") return;
	grid.stamp(0, 0, HEADWEAR[headwear], { b: headwearColor.base, o: headwearColor.other });
}
