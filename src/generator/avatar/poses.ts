/**
 * Poses of the avatar for each player state, see docs/gameplay.md#states.
 * A pose describes one 16×16 frame without colors; the painter turns it into pixels.
 */

export interface Point {
	x: number;
	y: number;
}

export type Legs = "stand" | "strideA" | "pass" | "strideB" | "tuck" | "apart" | "bent" | "dash";
export type Arms =
	| "hidden"
	| "swingFront"
	| "swingBack"
	| "raised"
	| "forward"
	| "meleeUp"
	| "meleeDown";

export interface Pose {
	legs: Legs;
	arms: Arms;
	/** Shift of everything above the legs (bob, lean, knockback). */
	bodyOffset: Point;
	/** Dead: the painted avatar is rotated by 90° and laid on the ground. */
	lying?: boolean;
}

export const AVATAR_STATES = [
	"idle",
	"run",
	"jump",
	"doubleJump",
	"fall",
	"wallSlide",
	"dash",
	"fly",
	"hurt",
	"dead",
] as const;
export type AvatarState = (typeof AVATAR_STATES)[number];

/**
 * What the arms do on top of the movement state. Guns and melee weapons are separate
 * sprites, drawn at the hand anchor of the frame.
 */
export const AVATAR_ACTIONS = ["none", "shoot", "meleeUp", "meleeDown"] as const;
export type AvatarAction = (typeof AVATAR_ACTIONS)[number];

export interface StateAnimation {
	frames: readonly Pose[];
	/** Duration of each frame, `null` for a single still frame. */
	frameMs: number | null;
}

const still: Point = { x: 0, y: 0 };
const pose = (legs: Legs, arms: Arms, bodyOffset: Point = still): Pose => ({
	legs,
	arms,
	bodyOffset,
});

export const ANIMATIONS: Readonly<Record<AvatarState, StateAnimation>> = {
	// breathing: the upper body sinks by 1 px
	idle: {
		frames: [pose("stand", "hidden"), pose("stand", "hidden", { x: 0, y: 1 })],
		frameMs: 500,
	},
	// the body rises on the passing frames, arms swing against the legs
	run: {
		frames: [
			pose("strideA", "swingBack"),
			pose("pass", "hidden", { x: 0, y: -1 }),
			pose("strideB", "swingFront"),
			pose("pass", "hidden", { x: 0, y: -1 }),
		],
		frameMs: 100,
	},
	jump: { frames: [pose("tuck", "swingBack")], frameMs: null },
	doubleJump: { frames: [pose("tuck", "raised"), pose("tuck", "swingFront")], frameMs: 80 },
	fall: { frames: [pose("apart", "raised")], frameMs: null },
	// back to the wall (on the right), arm raised against it
	wallSlide: { frames: [pose("bent", "raised")], frameMs: null },
	// leaning forward (left)
	dash: { frames: [pose("dash", "swingBack", { x: -1, y: 0 })], frameMs: null },
	// jetpack: the flame is a separate effect
	fly: { frames: [pose("apart", "hidden")], frameMs: null },
	// knocked back (right), the blinking is done by the renderer
	hurt: { frames: [pose("stand", "hidden", { x: 1, y: 0 })], frameMs: null },
	dead: { frames: [{ ...pose("stand", "hidden"), lying: true }], frameMs: null },
};

const ACTION_ARMS: Readonly<Record<Exclude<AvatarAction, "none">, Arms>> = {
	shoot: "forward",
	meleeUp: "meleeUp",
	meleeDown: "meleeDown",
};

/** The pose with the action applied on the arms. The dead don't act. */
export function withAction(base: Pose, action: AvatarAction): Pose {
	if (action === "none" || base.lying) return base;
	return { ...base, arms: ACTION_ARMS[action] };
}

/** Index of the frame to show `elapsedMs` after entering `state`, looping. */
export function frameIndex(state: AvatarState, elapsedMs: number): number {
	const { frames, frameMs } = ANIMATIONS[state];
	if (frameMs === null) return 0;
	return Math.floor(Math.max(0, elapsedMs) / frameMs) % frames.length;
}
