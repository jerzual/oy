import type { PixelGrid } from "../PixelGrid";
import type { AvatarTraits } from "../traits";

// Coordinates follow the 16×16 template in docs/inspiration/darkworld_mini/README.md.
// Avatars face left.

/** Legs at x 7 and 9 (rows 14–15) and the pants top (row 13 + belt at (9, 12)). */
export function drawLegs(grid: PixelGrid, { pants }: AvatarTraits): void {
	grid.rect(7, 13, 3, 1, pants).set(9, 12, pants);
	grid.rect(7, 14, 1, 2, pants).rect(9, 14, 1, 2, pants);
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
