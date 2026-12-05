import { describe, expect, test } from "vitest";
import { NearestFilter, SRGBColorSpace } from "three";
import { createAvatarTexture } from "./avatarTexture";

describe("createAvatarTexture", () => {
	test("paints the avatar on a 16x16 canvas with pixel-art sampling", () => {
		const texture = createAvatarTexture("QWERTY42");
		const canvas = texture.image as HTMLCanvasElement;
		expect([canvas.width, canvas.height]).toEqual([16, 16]);
		expect(texture.magFilter).toBe(NearestFilter);
		expect(texture.minFilter).toBe(NearestFilter);
		expect(texture.generateMipmaps).toBe(false);
		expect(texture.colorSpace).toBe(SRGBColorSpace);
	});

	test("is deterministic for a seed", () => {
		const pixels = (seed: string) => {
			const canvas = createAvatarTexture(seed).image as HTMLCanvasElement;
			return Array.from(canvas.getContext("2d")!.getImageData(0, 0, 16, 16).data);
		};
		expect(pixels("abc")).toEqual(pixels("abc"));
		expect(pixels("abc")).not.toEqual(pixels("xyz"));
	});
});
