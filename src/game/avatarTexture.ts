import { CanvasTexture, NearestFilter, SRGBColorSpace } from "three";
import { AVATAR_SIZE, AvatarPainter } from "../generator/AvatarPainter";

/**
 * Paints the seeded avatar (same as the join screen preview) on a 16x16 canvas
 * and wraps it in a texture sampled with nearest filtering, so pixels stay square.
 */
export function createAvatarTexture(
	seed: string,
	canvas: HTMLCanvasElement = document.createElement("canvas"),
): CanvasTexture {
	canvas.width = AVATAR_SIZE;
	canvas.height = AVATAR_SIZE;
	const context = canvas.getContext("2d");
	if (!context) throw new Error("2d canvas context is not available");

	const painter = new AvatarPainter(context);
	painter.withSeed(seed);
	painter.draw();

	const texture = new CanvasTexture(canvas);
	texture.magFilter = NearestFilter;
	texture.minFilter = NearestFilter;
	texture.generateMipmaps = false;
	texture.colorSpace = SRGBColorSpace;
	return texture;
}
