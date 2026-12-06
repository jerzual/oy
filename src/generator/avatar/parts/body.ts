import type { PixelGrid } from "../PixelGrid";
import type { Legs, Pose } from "../poses";
import type { AvatarTraits } from "../traits";

// Coordinates follow the 16×16 template in docs/inspiration/darkworld_mini/README.md.
// Avatars face left.

/**
 * Pants top and legs, rows 13–15 from x = 5 (`p` = pants). Facing left, so the front
 * leg is the left one. Row 12 is filled with pants too (the shirt covers it partly), so
 * there is no gap when the upper body rises.
 */
// prettier-ignore
const LEGS: Record<Legs, readonly string[]> = {
	stand: [
		"..ppp..",
		"..p.p..",
		"..p.p..",
	],
	strideA: [
		"..ppp..",
		".p...p.",
		"p.....p",
	],
	pass: [
		"..ppp..",
		"...pp..",
		"...p...",
	],
	strideB: [
		"..ppp..",
		"..p..p.",
		".p...p.",
	],
	// jump: feet pulled up
	tuck: [
		"..ppp..",
		"..ppp..",
		".......",
	],
	// fall / fly: legs dangling apart
	apart: [
		"..ppp..",
		".p...p.",
		".p...p.",
	],
	// wall-slide: knees bent away from the wall
	bent: [
		"..ppp..",
		".pp.p..",
		"....p..",
	],
	// dash: front leg stretched forward, back leg behind
	dash: [
		"..ppp..",
		"pp...p.",
		".....pp",
	],
};

export function drawLegs(grid: PixelGrid, { pants }: AvatarTraits, { legs }: Pose): void {
	grid.rect(7, 12, 3, 1, pants).stamp(5, 13, LEGS[legs], { p: pants });
}

/** Torso 3×3 at (7, 9), shirt hanging over the pants at (7–8, 12), highlight column on x 7. */
export function drawTorso(grid: PixelGrid, { shirt }: AvatarTraits): void {
	grid.rect(7, 9, 3, 3, shirt.base).rect(7, 12, 2, 1, shirt.base);
	grid.rect(7, 9, 1, 2, shirt.other);
}

/** Neck at (8, 8), in the skin shade (robots: a dark joint). */
export function drawNeck(grid: PixelGrid, { body, skin, eyes }: AvatarTraits): void {
	grid.set(8, 8, body === "robot" ? eyes.base : skin.other);
}
