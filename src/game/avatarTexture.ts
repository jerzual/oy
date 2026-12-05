import type { FlavorName } from "@catppuccin/palette";
import { CanvasTexture, NearestFilter, SRGBColorSpace } from "three";
import { AVATAR_SIZE, drawAvatar } from "../generator/avatar/AvatarPainter";
import { DEFAULT_FLAVOR } from "../generator/colors";

/**
 * Paints the seeded avatar (same as the join screen preview) on a 16x16 canvas
 * in the colors of `flavor`, and wraps it in a texture sampled with nearest filtering,
 * so pixels stay square.
 */
export function createAvatarTexture(
	seed: string,
	flavor: FlavorName = DEFAULT_FLAVOR,
	canvas: HTMLCanvasElement = document.createElement("canvas"),
): CanvasTexture {
	canvas.width = AVATAR_SIZE;
	canvas.height = AVATAR_SIZE;
	const context = canvas.getContext("2d");
	if (!context) throw new Error("2d canvas context is not available");

	drawAvatar(context, seed, { flavor });

	const texture = new CanvasTexture(canvas);
	texture.magFilter = NearestFilter;
	texture.minFilter = NearestFilter;
	texture.generateMipmaps = false;
	texture.colorSpace = SRGBColorSpace;
	return texture;
}
