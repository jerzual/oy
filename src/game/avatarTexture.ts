import type { FlavorName } from "@catppuccin/palette";
import { CanvasTexture, NearestFilter, SRGBColorSpace, type Texture } from "three";
import {
	AVATAR_SIZE,
	drawAvatarSheet,
	type AvatarSheet,
	type SheetFrame,
} from "../generator/avatar/AvatarPainter";
import type { Point } from "../generator/avatar/poses";
import { DEFAULT_FLAVOR } from "../generator/colors";

export type Facing = "left" | "right";

interface CacheEntry {
	sheet: AvatarSheet;
	texture: CanvasTexture;
	users: number;
}

/** One painted sheet per seed and flavor, shared by every sprite showing it. */
const cache = new Map<string, CacheEntry>();

export interface AvatarSheetHandle {
	sheet: AvatarSheet;
	/** Own copy of the texture (own frame offset), sharing the painted canvas and the GPU upload. */
	texture: Texture;
	/** Counts this handle as a user of the cached sheet (once, until released). */
	retain(): void;
	/**
	 * Stops using the sheet and disposes the texture copy; the sheet is dropped when its
	 * last user releases it. `retain` again afterwards is allowed (React StrictMode).
	 */
	release(): void;
}

function createSheetTexture(seed: string, flavor: FlavorName): CacheEntry {
	const canvas = document.createElement("canvas");
	const sheet = drawAvatarSheet(canvas, seed, flavor);
	const texture = new CanvasTexture(canvas);
	texture.magFilter = NearestFilter;
	texture.minFilter = NearestFilter;
	texture.generateMipmaps = false;
	texture.colorSpace = SRGBColorSpace;
	return { sheet, texture, users: 0 };
}

/**
 * Gets the sprite sheet of an avatar (painted once per seed and flavor) with a
 * texture of its own, sampled with nearest filtering so pixels stay square.
 * Call `retain` when it gets used (an effect) and `release` when done (its cleanup).
 */
export function acquireAvatarSheet(
	seed: string,
	flavor: FlavorName = DEFAULT_FLAVOR,
): AvatarSheetHandle {
	const key = `${flavor}:${seed}`;
	let found = cache.get(key);
	if (!found) {
		found = createSheetTexture(seed, flavor);
		cache.set(key, found);
	}
	const entry = found;
	const texture = entry.texture.clone();
	let retained = false;
	return {
		sheet: entry.sheet,
		texture,
		retain() {
			if (retained) return;
			retained = true;
			if (!cache.has(key)) cache.set(key, entry);
			entry.users++;
		},
		release() {
			if (!retained) return;
			retained = false;
			texture.dispose();
			entry.users--;
			if (entry.users === 0) {
				entry.texture.dispose();
				cache.delete(key);
			}
		},
	};
}

/** Number of cached sheets, for tests. */
export function cachedSheetCount(): number {
	return cache.size;
}

export interface FrameUv {
	offset: [x: number, y: number];
	repeat: [x: number, y: number];
}

/**
 * Texture offset / repeat showing one frame of the sheet. The sheet faces left;
 * facing right flips the frame with a negative horizontal repeat.
 */
export function frameUv(sheet: AvatarSheet, frame: SheetFrame, facing: Facing): FrameUv {
	const { width, height } = sheet.grid;
	const w = AVATAR_SIZE / width;
	const h = AVATAR_SIZE / height;
	// texture v goes up, sheet rows go down
	const v = 1 - (frame.y + AVATAR_SIZE) / height;
	return facing === "left"
		? { offset: [frame.x / width, v], repeat: [w, h] }
		: { offset: [(frame.x + AVATAR_SIZE) / width, v], repeat: [-w, h] };
}

/** Shows `frame` on `texture`. */
export function applyFrame(
	texture: Texture,
	sheet: AvatarSheet,
	frame: SheetFrame,
	facing: Facing,
): void {
	const { offset, repeat } = frameUv(sheet, frame, facing);
	texture.offset.set(...offset);
	texture.repeat.set(...repeat);
}

/**
 * Position of the hand (center of its pixel) relative to the sprite center, in world
 * units (1 unit = 1 pixel, y up), mirrored when facing right. `null` when hidden.
 */
export function handOffset(hand: Point | null, facing: Facing): Point | null {
	if (!hand) return null;
	const half = AVATAR_SIZE / 2;
	const x = hand.x + 0.5 - half;
	return { x: facing === "left" ? x : -x, y: half - (hand.y + 0.5) };
}
