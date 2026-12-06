import { afterEach, describe, expect, test } from "vitest";
import { NearestFilter, SRGBColorSpace } from "three";
import { AVATAR_SIZE, paintAvatarSheet } from "../generator/avatar/AvatarPainter";
import { rollTraits } from "../generator/avatar/traits";
import {
	acquireAvatarSheet,
	applyFrame,
	cachedSheetCount,
	frameUv,
	handOffset,
	type AvatarSheetHandle,
} from "./avatarTexture";

const handles: AvatarSheetHandle[] = [];
const acquire = (...args: Parameters<typeof acquireAvatarSheet>) => {
	const handle = acquireAvatarSheet(...args);
	handle.retain();
	handles.push(handle);
	return handle;
};
afterEach(() => {
	for (const handle of handles.splice(0)) handle.release();
});

describe("acquireAvatarSheet", () => {
	test("paints the sheet on a canvas with pixel-art sampling", () => {
		const { sheet, texture } = acquire("QWERTY42");
		const canvas = texture.image as HTMLCanvasElement;
		expect([canvas.width, canvas.height]).toEqual([sheet.grid.width, sheet.grid.height]);
		expect(texture.magFilter).toBe(NearestFilter);
		expect(texture.minFilter).toBe(NearestFilter);
		expect(texture.generateMipmaps).toBe(false);
		expect(texture.colorSpace).toBe(SRGBColorSpace);
	});

	test("is deterministic for a seed", () => {
		const pixels = (seed: string, flavor: "mocha" | "latte" = "mocha") => {
			const canvas = acquire(seed, flavor).texture.image as HTMLCanvasElement;
			return Array.from(
				canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height).data,
			);
		};
		expect(pixels("abc")).toEqual(pixels("abc"));
		expect(pixels("abc")).not.toEqual(pixels("xyz"));
		expect(pixels("abc")).not.toEqual(pixels("abc", "latte"));
	});

	test("shares one painted sheet per seed and flavor, with a texture per user", () => {
		const a = acquireAvatarSheet("shared");
		const b = acquireAvatarSheet("shared");
		const latte = acquireAvatarSheet("shared", "latte");
		for (const handle of [a, b, latte]) handle.retain();
		a.retain(); // retaining twice counts once
		expect(a.sheet).toBe(b.sheet);
		expect(a.texture).not.toBe(b.texture);
		expect(a.texture.source).toBe(b.texture.source);
		expect(latte.sheet).not.toBe(a.sheet);
		expect(cachedSheetCount()).toBe(2);

		a.release();
		a.release(); // releasing twice too
		expect(cachedSheetCount()).toBe(2);
		b.release();
		latte.release();
		expect(cachedSheetCount()).toBe(0);
		const again = acquireAvatarSheet("shared");
		expect(again.sheet).not.toBe(a.sheet);
		expect(cachedSheetCount()).toBe(1);
		again.retain();
		again.release();
		expect(cachedSheetCount()).toBe(0);
	});

	test("can be retained again after its release, like React StrictMode does", () => {
		const handle = acquireAvatarSheet("strict");
		handle.retain();
		handle.release();
		expect(cachedSheetCount()).toBe(0);
		handle.retain();
		expect(cachedSheetCount()).toBe(1);
		expect(acquireAvatarSheet("strict").sheet).toBe(handle.sheet);
		handle.release();
		expect(cachedSheetCount()).toBe(0);
	});
});

describe("frameUv", () => {
	// not from the cache, so it doesn't count in the cache tests
	const sheet = paintAvatarSheet(rollTraits("uv"));
	const { width, height } = sheet.grid;

	test("first frame facing left: top-left of the sheet, v going up", () => {
		const uv = frameUv(sheet, sheet.frames.idle.none[0], "left");
		expect(uv.repeat).toEqual([AVATAR_SIZE / width, AVATAR_SIZE / height]);
		expect(uv.offset[0]).toBe(0);
		expect(uv.offset[1]).toBeCloseTo(1 - AVATAR_SIZE / height);
	});

	test("facing right flips the frame horizontally", () => {
		const frame = sheet.frames.run.shoot[2];
		const left = frameUv(sheet, frame, "left");
		const right = frameUv(sheet, frame, "right");
		expect(right.repeat).toEqual([-left.repeat[0], left.repeat[1]]);
		expect(right.offset[0]).toBeCloseTo(left.offset[0] + left.repeat[0]);
		expect(right.offset[1]).toBe(left.offset[1]);
	});

	test("applyFrame sets the texture offset and repeat", () => {
		const { texture } = acquire("apply");
		const frame = sheet.frames.dead.none[0];
		applyFrame(texture, sheet, frame, "right");
		const { offset, repeat } = frameUv(sheet, frame, "right");
		expect(texture.offset.toArray()).toEqual(offset);
		expect(texture.repeat.toArray()).toEqual(repeat);
	});
});

describe("handOffset", () => {
	test("is relative to the sprite center, y up, mirrored facing right", () => {
		// shooting hand at (5, 10)
		expect(handOffset({ x: 5, y: 10 }, "left")).toEqual({ x: -2.5, y: -2.5 });
		expect(handOffset({ x: 5, y: 10 }, "right")).toEqual({ x: 2.5, y: -2.5 });
		expect(handOffset(null, "left")).toBeNull();
	});
});
