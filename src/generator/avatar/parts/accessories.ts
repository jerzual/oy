import type { GameColorName } from "../../colors";
import type { PixelGrid } from "../PixelGrid";
import type { AvatarTraits } from "../traits";

const GLASSES_FRAME: GameColorName = "white";
const GLASSES_ARM: GameColorName = "subtext0";
const SUNGLASSES: GameColorName = "black";

/** Two 2×2 lenses over the eyes, with the bridge and the arm (`a`) on row 5. */
const GLASSES = ["ffaffa", "ff.ff"];
const EARRING: GameColorName = "red";

/** Glasses, sunglasses, beard or earring, drawn over the face. */
export function drawFaceAccessory(
	grid: PixelGrid,
	{ faceAccessory, hairColor }: AvatarTraits,
): void {
	switch (faceAccessory) {
		case "glasses":
			grid.stamp(5, 5, GLASSES, { f: GLASSES_FRAME, a: GLASSES_ARM });
			break;
		case "sunglasses":
			grid.stamp(5, 5, GLASSES, { f: SUNGLASSES, a: SUNGLASSES });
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
