import type { FlavorName } from "@catppuccin/palette";
import { DEFAULT_FLAVOR } from "../colors";
import { drawFaceAccessory } from "./parts/accessories";
import { drawArms, handOf } from "./parts/arms";
import { drawLegs, drawNeck, drawTorso } from "./parts/body";
import { drawHair } from "./parts/hair";
import { drawEyes, drawHead } from "./parts/head";
import { drawHeadwear } from "./parts/headwear";
import { PixelGrid } from "./PixelGrid";
import {
	ANIMATIONS,
	AVATAR_ACTIONS,
	AVATAR_STATES,
	withAction,
	type AvatarAction,
	type AvatarState,
	type Point,
	type Pose,
} from "./poses";
import { rollTraits, type AvatarTraits } from "./traits";

/** Avatars are 16×16 pixels, like tiles. */
export const AVATAR_SIZE = 16;

type Part = (grid: PixelGrid, traits: AvatarTraits, pose: Pose) => void;

/** Everything above the legs, in drawing order (later ones on top), moved by `bodyOffset`. */
const UPPER_PARTS: readonly Part[] = [
	drawTorso,
	drawHead,
	drawNeck,
	drawEyes,
	drawFaceAccessory,
	drawHair,
	drawHeadwear,
	drawArms,
];

/** Idle, first frame. */
export const DEFAULT_POSE: Pose = ANIMATIONS.idle.frames[0];

export interface AvatarFrame {
	grid: PixelGrid;
	/** Where guns / melee weapons attach, in frame pixels; `null` when the hand is hidden. */
	hand: Point | null;
	/** Colored pixels lost outside the frame while painting, should be 0. */
	clipped: number;
}

/** Moves the painted pixels down so the lowest one sits on the last row. */
function dropToGround(grid: PixelGrid): PixelGrid {
	let lowest = -1;
	grid.forEach((_x, y, pixel) => {
		if (pixel !== null) lowest = Math.max(lowest, y);
	});
	return lowest < 0 ? grid : grid.shift(0, grid.height - 1 - lowest);
}

/** Paints one frame of the avatar (facing left) and its hand anchor. */
export function paintAvatarFrame(traits: AvatarTraits, pose: Pose = DEFAULT_POSE): AvatarFrame {
	const upper = new PixelGrid(AVATAR_SIZE);
	for (const part of UPPER_PARTS) part(upper, traits, pose);
	const grid = new PixelGrid(AVATAR_SIZE);
	drawLegs(grid, traits, pose);
	grid.draw(upper, pose.bodyOffset.x, pose.bodyOffset.y);

	if (pose.lying) {
		// head on the face side (left), lying on the ground
		const lying = dropToGround(grid.rotate90(false));
		return { grid: lying, hand: null, clipped: upper.clipped + grid.clipped + lying.clipped };
	}
	const hand = handOf(pose.arms);
	return {
		grid,
		hand: hand && { x: hand.x + pose.bodyOffset.x, y: hand.y + pose.bodyOffset.y },
		clipped: upper.clipped + grid.clipped,
	};
}

/** Paints the avatar into a 16×16 grid of game colors, idle by default. */
export function paintAvatar(traits: AvatarTraits, pose: Pose = DEFAULT_POSE): PixelGrid {
	return paintAvatarFrame(traits, pose).grid;
}

export interface SheetFrame {
	/** top-left corner of the frame in the sheet, in pixels */
	x: number;
	y: number;
	hand: Point | null;
}

export interface AvatarSheet {
	traits: AvatarTraits;
	/** all frames, facing left: one row per (state, action), one column per frame */
	grid: PixelGrid;
	frames: Record<AvatarState, Record<AvatarAction, SheetFrame[]>>;
}

const SHEET_COLUMNS = Math.max(...AVATAR_STATES.map((state) => ANIMATIONS[state].frames.length));

/**
 * Paints every frame of every state, with each action, into one sheet.
 * Facing right is done by the renderer (mirrored sprite), not in the sheet.
 */
export function paintAvatarSheet(traits: AvatarTraits): AvatarSheet {
	const rows = AVATAR_STATES.length * AVATAR_ACTIONS.length;
	const grid = new PixelGrid(SHEET_COLUMNS * AVATAR_SIZE, rows * AVATAR_SIZE);
	const frames = {} as AvatarSheet["frames"];
	let row = 0;
	for (const state of AVATAR_STATES) {
		frames[state] = {} as Record<AvatarAction, SheetFrame[]>;
		for (const action of AVATAR_ACTIONS) {
			const y = row * AVATAR_SIZE;
			frames[state][action] = ANIMATIONS[state].frames.map((base, column) => {
				const x = column * AVATAR_SIZE;
				const frame = paintAvatarFrame(traits, withAction(base, action));
				grid.draw(frame.grid, x, y);
				return { x, y, hand: frame.hand };
			});
			row++;
		}
	}
	return { traits, grid, frames };
}

export interface DrawAvatarOptions {
	flavor?: FlavorName;
	x?: number;
	y?: number;
	pose?: Pose;
}

/**
 * Rolls the traits of `seed` and draws the avatar on a canvas at (`x`, `y`), clearing
 * its 16×16 area first. Returns the traits.
 */
export function drawAvatar(
	context: CanvasRenderingContext2D,
	seed: string,
	{ flavor = DEFAULT_FLAVOR, x = 0, y = 0, pose = DEFAULT_POSE }: DrawAvatarOptions = {},
): AvatarTraits {
	const traits = rollTraits(seed);
	context.clearRect(x, y, AVATAR_SIZE, AVATAR_SIZE);
	paintAvatar(traits, pose).blit(context, x, y, flavor);
	return traits;
}

/**
 * Paints the whole sheet of `seed` on `canvas` (resized to fit) in the colors of
 * `flavor`, returns the frame layout.
 */
export function drawAvatarSheet(
	canvas: HTMLCanvasElement,
	seed: string,
	flavor: FlavorName = DEFAULT_FLAVOR,
): AvatarSheet {
	const sheet = paintAvatarSheet(rollTraits(seed));
	canvas.width = sheet.grid.width;
	canvas.height = sheet.grid.height;
	const context = canvas.getContext("2d");
	if (!context) throw new Error("2d canvas context is not available");
	sheet.grid.blit(context, 0, 0, flavor);
	return sheet;
}
