import type { GameColorName } from "../../colors";
import type { PixelGrid } from "../PixelGrid";
import type { AvatarTraits } from "../traits";

const GLASSES_FRAME: GameColorName = "rosewater";
const GLASSES_ARM: GameColorName = "subtext0";
const SHADES: GameColorName = "crust";
const EARRING: GameColorName = "red";

/** Glasses, shades, beard or earring, drawn over the face. */
export function drawFaceAccessory(
	grid: PixelGrid,
	{ faceAccessory, hairColor }: AvatarTraits,
): void {
	switch (faceAccessory) {
		case "glasses":
			// two 2×2 lenses over the eyes, with the bridge and the arm on row 5
			grid.stamp(5, 5, ["ffaffa", "ff.ff"], { f: GLASSES_FRAME, a: GLASSES_ARM });
			break;
		case "shades":
			// dark band over the top row of the eyes
			grid.stamp(6, 5, ["s.ss"], { s: SHADES });
			break;
		case "beard":
			grid.rect(6, 7, 5, 1, hairColor);
			break;
		case "earring":
			grid.set(10, 8, EARRING);
			break;
		case "none":
			break;
	}
}
