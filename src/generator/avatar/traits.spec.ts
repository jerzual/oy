import { describe, expect, test } from "vitest";
import { gamePalette, type GameColorName } from "../colors";
import {
	BODY_TYPES,
	EYE_TYPES,
	FACE_ACCESSORIES,
	HAIR_STYLES,
	HEADWEARS,
	rollTraits,
	type AvatarTraits,
} from "./traits";

const seeds = Array.from({ length: 500 }, (_, i) => `seed-${i}`);
const all = seeds.map(rollTraits);

const colorsOf = (t: AvatarTraits): GameColorName[] => [
	t.skin.base,
	t.skin.other,
	t.eyes.base,
	t.eyes.other,
	t.hairColor,
	t.headwearColor.base,
	t.headwearColor.other,
	t.shirt.base,
	t.shirt.other,
	t.pants,
];

describe("rollTraits", () => {
	test("is deterministic for a seed", () => {
		expect(rollTraits("abc")).toEqual(rollTraits("abc"));
		expect(rollTraits("abc")).not.toEqual(rollTraits("xyz"));
	});

	test("is plain serialisable data", () => {
		const traits = rollTraits("abc");
		expect(JSON.parse(JSON.stringify(traits))).toEqual(traits);
	});

	test("only uses game colors", () => {
		const palette = gamePalette();
		for (const traits of all) {
			for (const color of colorsOf(traits)) expect(palette.has(color)).toBe(true);
		}
	});

	test("every variant shows up", () => {
		const seen = (key: keyof AvatarTraits) => new Set(all.map((t) => t[key]));
		expect(seen("body")).toEqual(new Set(BODY_TYPES));
		expect(seen("eyeType")).toEqual(new Set(EYE_TYPES));
		expect(seen("hairStyle")).toEqual(new Set(HAIR_STYLES));
		expect(seen("headwear")).toEqual(new Set(HEADWEARS));
		expect(seen("faceAccessory")).toEqual(new Set(FACE_ACCESSORIES));
	});

	test("robots have no hair nor face accessory", () => {
		const robots = all.filter((t) => t.body === "robot");
		expect(robots.length).toBeGreaterThan(0);
		for (const robot of robots) {
			expect(robot.hairStyle).toBe("bald");
			expect(robot.faceAccessory).toBe("none");
		}
	});

	test("bicolor eyes always have two colors", () => {
		for (const t of all.filter((t) => t.eyeType === "bicolor")) {
			expect(t.eyes.base).not.toBe(t.eyes.other);
		}
	});

	test("hair never has the color of the face", () => {
		for (const t of all) expect(t.hairColor).not.toBe(t.skin.base);
	});

	test("sunglasses are very rare", () => {
		const count = (accessory: string) => all.filter((t) => t.faceAccessory === accessory).length;
		expect(count("sunglasses")).toBeGreaterThan(0);
		expect(count("sunglasses")).toBeLessThan(all.length / 20);
		expect(count("sunglasses")).toBeLessThan(count("glasses") / 2);
	});
});
