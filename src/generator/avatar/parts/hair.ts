import type { PixelGrid } from "../PixelGrid";
import type { AvatarTraits, HairStyle } from "../traits";

/** Brim row of hats: hair above it is hidden when wearing one. */
const HAT_BRIM_Y = 3;

/**
 * Hair templates, full 16 px wide rows starting at y = 0 (`h` = hair, `.` = untouched).
 * Taken from docs/inspiration/darkworld_mini/pixelmap.md; hair sits on top and on the
 * back (right) of the head, the face is on the left.
 */
const HAIR: Record<Exclude<HairStyle, "bald">, readonly string[]> = {
	short: [
		"................",
		"................",
		".....hhhhhh.....",
		".....hhhhhhh....",
		".........hhh....",
		"...........h....",
		"...........h....",
		"..........hh....",
	],
	spiky: [
		"................",
		".....h.h........",
		".....hhhhhh.....",
		".....hhhhhhh....",
		".........hhh....",
		"...........h....",
		"...........h....",
		"..........hh....",
	],
	long: [
		"................",
		"................",
		".....hhhhhh.....",
		".....h.hhhhh....",
		".........hhh....",
		"...........h....",
		"...........h....",
		"..........hh....",
		"................",
		"...........h....",
		"...........h....",
	],
	sideTuft: [
		"................",
		"................",
		"................",
		"................",
		"..........hhh...",
		"..........hh....",
	],
};

export function drawHair(grid: PixelGrid, { hairStyle, hairColor, headwear }: AvatarTraits): void {
	if (hairStyle === "bald") return;
	const rows = HAIR[hairStyle];
	// under a hat, only the hair below the brim shows
	const firstRow = headwear === "none" ? 0 : HAT_BRIM_Y + 1;
	grid.stamp(0, firstRow, rows.slice(firstRow), { h: hairColor });
}
