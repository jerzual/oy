import type { PixelGrid } from "../PixelGrid";
import type { AvatarTraits } from "../traits";

/** Head 5×5 at (6, 3). Robots have a taller 5×6 head from row 2, with vents on row 3. */
export function drawHead(grid: PixelGrid, { body, skin, eyes }: AvatarTraits): void {
	if (body === "robot") {
		grid.rect(6, 2, 5, 6, skin.base);
		grid.stamp(6, 3, ["vdvdv"], { v: skin.other, d: eyes.base });
		return;
	}
	grid.rect(6, 3, 5, 5, skin.base);
}

/** Two eyes at x 6 and 8 on row 5, facing left. */
export function drawEyes(grid: PixelGrid, { eyeType, eyes }: AvatarTraits): void {
	switch (eyeType) {
		case "dot":
			grid.set(6, 5, eyes.base).set(8, 5, eyes.base);
			break;
		case "vertical":
			grid.rect(6, 5, 1, 2, eyes.base).rect(8, 5, 1, 2, eyes.base);
			break;
		case "bicolor":
			grid.set(6, 5, eyes.base).set(8, 5, eyes.base);
			grid.set(6, 6, eyes.other).set(8, 6, eyes.other);
			break;
		case "wide":
			grid.set(6, 5, eyes.base).rect(8, 5, 2, 1, eyes.base);
			break;
	}
}
