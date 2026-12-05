import type { FlavorName } from "@catppuccin/palette";
import { DEFAULT_FLAVOR } from "../colors";
import { drawFaceAccessory } from "./parts/accessories";
import { drawLegs, drawNeck, drawTorso } from "./parts/body";
import { drawHair } from "./parts/hair";
import { drawEyes, drawHead } from "./parts/head";
import { drawHeadwear } from "./parts/headwear";
import { PixelGrid } from "./PixelGrid";
import { rollTraits, type AvatarTraits } from "./traits";

/** Avatars are 16×16 pixels, like tiles. */
export const AVATAR_SIZE = 16;

/** Parts in drawing order, later ones are drawn on top. */
const PARTS = [
	drawLegs,
	drawTorso,
	drawHead,
	drawNeck,
	drawEyes,
	drawFaceAccessory,
	drawHair,
	drawHeadwear,
] as const;

/** Paints the avatar (idle, facing left) into a 16×16 grid of game colors. */
export function paintAvatar(traits: AvatarTraits): PixelGrid {
	const grid = new PixelGrid(AVATAR_SIZE);
	for (const part of PARTS) part(grid, traits);
	return grid;
}

export interface DrawAvatarOptions {
	flavor?: FlavorName;
	x?: number;
	y?: number;
}

/**
 * Rolls the traits of `seed` and draws the avatar on a canvas at (`x`, `y`), clearing
 * its 16×16 area first. Returns the traits.
 */
export function drawAvatar(
	context: CanvasRenderingContext2D,
	seed: string,
	{ flavor = DEFAULT_FLAVOR, x = 0, y = 0 }: DrawAvatarOptions = {},
): AvatarTraits {
	const traits = rollTraits(seed);
	context.clearRect(x, y, AVATAR_SIZE, AVATAR_SIZE);
	paintAvatar(traits).blit(context, x, y, flavor);
	return traits;
}
