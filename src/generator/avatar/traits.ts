import seedrandom from "seedrandom";
import type { GameColorName } from "../colors";

/** A base color and its darker (shade) or lighter (highlight) companion. */
export interface ColorPair {
	base: GameColorName;
	other: GameColorName;
}

export const BODY_TYPES = ["human", "robot"] as const;
export const EYE_TYPES = ["dot", "vertical", "bicolor", "wide"] as const;
export const HAIR_STYLES = ["bald", "short", "spiky", "long", "sideTuft"] as const;
export const HEADWEARS = ["none", "cap", "topHat"] as const;
export const FACE_ACCESSORIES = ["none", "glasses", "sunglasses", "beard", "earring"] as const;

export type BodyType = (typeof BODY_TYPES)[number];
export type EyeType = (typeof EYE_TYPES)[number];
export type HairStyle = (typeof HAIR_STYLES)[number];
export type Headwear = (typeof HEADWEARS)[number];
export type FaceAccessory = (typeof FACE_ACCESSORIES)[number];

/** Everything that makes an avatar unique, rolled from the seed. Plain and serialisable. */
export interface AvatarTraits {
	body: BodyType;
	/** base = face, other = shade (neck) */
	skin: ColorPair;
	eyeType: EyeType;
	/** base = eye color, other = lower half of bicolor eyes */
	eyes: ColorPair;
	hairStyle: HairStyle;
	hairColor: GameColorName;
	headwear: Headwear;
	/** cap: base = cap, other = top highlight; top hat: base = hat, other = plume */
	headwearColor: ColorPair;
	faceAccessory: FaceAccessory;
	/** base = shirt, other = highlight (front column) */
	shirt: ColorPair;
	pants: GameColorName;
}

const pair = (base: GameColorName, other: GameColorName): ColorPair => ({ base, other });

export const SKINS: readonly ColorPair[] = [
	pair("peach", "peach-dark"),
	pair("peach-dark", "peach-deep"),
	pair("yellow", "yellow-dark"),
	pair("rosewater", "flamingo"),
];
export const ROBOT_SKIN = pair("subtext0", "overlay0");
export const EYES: readonly ColorPair[] = [
	pair("base", "base"),
	pair("blue-deep", "blue-deep"),
	pair("green-dark", "green"),
	pair("sapphire-dark", "sapphire"),
];
export const ROBOT_EYES = pair("surface0", "surface0");
export const HAIR_COLORS: readonly GameColorName[] = [
	"yellow-dark",
	"peach-dark",
	"maroon-deep",
	"surface0",
	"rosewater",
];
export const CAP_COLORS: readonly ColorPair[] = [
	pair("mauve-dark", "mauve"),
	pair("blue-dark", "blue"),
	pair("red-dark", "red"),
];
export const TOP_HAT_COLOR = pair("surface0", "red-dark");
export const SHIRTS: readonly ColorPair[] = [
	pair("green-dark", "green"),
	pair("sapphire-dark", "sapphire"),
	pair("red-dark", "red"),
	pair("mauve-dark", "mauve"),
	pair("yellow-deep", "yellow-dark"),
	pair("peach-dark", "peach"),
	pair("lavender-dark", "lavender"),
];
export const ROBOT_SHIRT = pair("overlay1", "subtext0");
export const PANTS: readonly GameColorName[] = [
	"surface0",
	"surface1",
	"blue-deep",
	"maroon-deep",
	"mauve-deep",
];

/** 1 avatar out of `ROBOT_CHANCE` is a robot. */
const ROBOT_CHANCE = 12;

type Weighted<T> = readonly (readonly [value: T, weight: number])[];

const EYE_WEIGHTS: Weighted<EyeType> = [
	["dot", 3],
	["vertical", 2],
	["bicolor", 1],
	["wide", 1],
];
const HAIR_WEIGHTS: Weighted<HairStyle> = [
	["bald", 1],
	["short", 3],
	["spiky", 2],
	["long", 2],
	["sideTuft", 1],
];
const HEADWEAR_WEIGHTS: Weighted<Headwear> = [
	["none", 6],
	["cap", 2],
	["topHat", 1],
];
const ACCESSORY_WEIGHTS: Weighted<FaceAccessory> = [
	["none", 6],
	["glasses", 1],
	// very rare: about 1 avatar in 40
	["sunglasses", 0.25],
	["beard", 1],
	["earring", 1],
];

function pick<T>(rng: seedrandom.PRNG, values: readonly T[]): T {
	return values[Math.floor(rng.quick() * values.length)];
}

function pickWeighted<T>(rng: seedrandom.PRNG, values: Weighted<T>): T {
	const total = values.reduce((sum, [, weight]) => sum + weight, 0);
	let roll = rng.quick() * total;
	for (const [value, weight] of values) {
		roll -= weight;
		if (roll < 0) return value;
	}
	return values[values.length - 1][0];
}

/**
 * Rolls the traits of an avatar. Every value is always drawn, in this fixed order,
 * whatever the previous results, so adding a rule never shifts the other traits of a seed.
 */
export function rollTraits(seed: string): AvatarTraits {
	const rng = seedrandom(seed);
	const robot = Math.floor(rng.quick() * ROBOT_CHANCE) === 0;
	const skin = pick(rng, SKINS);
	const eyeType = pickWeighted(rng, EYE_WEIGHTS);
	const eyes = pick(rng, EYES);
	const hairStyle = pickWeighted(rng, HAIR_WEIGHTS);
	const rolledHair = pick(rng, HAIR_COLORS);
	const headwear = pickWeighted(rng, HEADWEAR_WEIGHTS);
	const capColor = pick(rng, CAP_COLORS);
	const faceAccessory = pickWeighted(rng, ACCESSORY_WEIGHTS);
	const shirt = pick(rng, SHIRTS);
	const pants = pick(rng, PANTS);

	if (robot) {
		// robots: grey all over, slit eyes, no hair, no accessory, hats allowed
		return {
			body: "robot",
			skin: ROBOT_SKIN,
			eyeType: "vertical",
			eyes: ROBOT_EYES,
			hairStyle: "bald",
			hairColor: rolledHair,
			headwear,
			headwearColor: headwear === "topHat" ? TOP_HAT_COLOR : capColor,
			faceAccessory: "none",
			shirt: ROBOT_SHIRT,
			pants: "surface0",
		};
	}
	return {
		body: "human",
		skin,
		// bicolor needs a two-tone eye color
		eyeType: eyeType === "bicolor" && eyes.base === eyes.other ? "vertical" : eyeType,
		eyes,
		hairStyle,
		// hair the same color as the face would be invisible: take the next hair color
		hairColor:
			rolledHair === skin.base
				? HAIR_COLORS[(HAIR_COLORS.indexOf(rolledHair) + 1) % HAIR_COLORS.length]
				: rolledHair,
		headwear,
		headwearColor: headwear === "topHat" ? TOP_HAT_COLOR : capColor,
		faceAccessory,
		shirt,
		pants,
	};
}
