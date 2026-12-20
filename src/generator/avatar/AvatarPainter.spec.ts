import { describe, expect, test } from "vitest";
import { gamePalette } from "../colors";
import {
	AVATAR_SIZE,
	drawAvatar,
	paintAvatar,
	paintAvatarFrame,
	paintAvatarSheet,
} from "./AvatarPainter";
import { ANIMATIONS, AVATAR_ACTIONS, AVATAR_STATES, withAction, type Legs } from "./poses";
import { rollTraits, type AvatarTraits, type HairStyle } from "./traits";

const traits: AvatarTraits = {
	body: "human",
	skin: { base: "peach", other: "peach-dark" },
	eyeType: "dot",
	eyes: { base: "base", other: "base" },
	hairStyle: "bald",
	hairColor: "surface0",
	headwear: "none",
	headwearColor: { base: "mauve-dark", other: "mauve" },
	faceAccessory: "none",
	shirt: { base: "green-dark", other: "green" },
	pants: "surface1",
};

const symbols = {
	peach: "s",
	"peach-dark": "n",
	base: "e",
	"green-dark": "g",
	green: "G",
	surface1: "p",
} as const;

// a…z plus enough seeds to hit every trait combination
const seeds = [
	...Array.from({ length: 26 }, (_, i) => String.fromCharCode(97 + i)),
	...Array.from({ length: 174 }, (_, i) => `seed-${i}`),
];

describe("paintAvatar", () => {
	test("follows the reference template", () => {
		expect(paintAvatar(traits).toStrings(symbols)).toEqual([
			"................",
			"................",
			"................",
			"......sssss.....",
			"......sssss.....",
			"......esess.....",
			"......sssss.....",
			"......sssss.....",
			"........n.......",
			".......Ggg......",
			".......Ggg......",
			".......ggg......",
			".......ggp......",
			".......ppp......",
			".......p.p......",
			".......p.p......",
		]);
	});

	test.each(seeds)("seed %s: every frame in the palette, nothing clipped, feet down", (seed) => {
		const traits = rollTraits(seed);
		const palette = gamePalette();
		for (const state of AVATAR_STATES) {
			for (const action of AVATAR_ACTIONS) {
				for (const base of ANIMATIONS[state].frames) {
					const { grid, clipped } = paintAvatarFrame(traits, withAction(base, action));
					// feet (or the lying body) on the last row, except when tucked up in a jump
					const grounded = base.legs === "tuck" || grid.toStrings()[15].includes("#");
					const inPalette = [...grid.colors()].every((color) => palette.has(color));
					// the frame name in the compared value, so a failure says which one
					expect({ frame: `${state}/${action}`, clipped, inPalette, grounded }).toEqual({
						frame: `${state}/${action}`,
						clipped: 0,
						inPalette: true,
						grounded: true,
					});
				}
			}
		}
	});
});

describe("parts", () => {
	// every pixel's color name, so color-only changes count
	const rows = (overrides: Partial<AvatarTraits>) => {
		const pixels: (string | null)[] = [];
		paintAvatar({ ...traits, ...overrides }).forEach((_x, _y, pixel) => pixels.push(pixel));
		return pixels;
	};
	const bald = rows({});

	test.each(["short", "spiky", "long", "sideTuft"] as const)("hair %s is drawn", (hairStyle) => {
		expect(rows({ hairStyle })).not.toEqual(bald);
	});

	test("spiky hair has tufts on row 1, long hair a ponytail down to row 10", () => {
		const hair = (hairStyle: HairStyle, y: number) =>
			paintAvatar({ ...traits, hairStyle }).toStrings({ [traits.hairColor]: "h" })[y];
		expect(hair("spiky", 1)).toMatch(/h/);
		expect(hair("short", 1)).not.toMatch(/h/);
		expect(hair("long", 10)).toMatch(/h/);
		expect(hair("short", 10)).not.toMatch(/h/);
	});

	test.each(["cap", "topHat"] as const)(
		"%s has a brim sticking out on the face side",
		(headwear) => {
			const grid = paintAvatar({ ...traits, headwear });
			expect(grid.get(4, 3)).toBe(traits.headwearColor.base);
			expect(grid.get(5, 3)).toBe(traits.headwearColor.base);
		},
	);

	test("hats hide the hair above the brim", () => {
		const grid = paintAvatar({ ...traits, hairStyle: "spiky", headwear: "topHat" });
		for (let y = 0; y < 3; y++) {
			for (let x = 0; x < 16; x++) expect(grid.get(x, y)).not.toBe(traits.hairColor);
		}
	});

	test.each(["glasses", "sunglasses", "beard", "earring"] as const)(
		"face accessory %s is drawn",
		(faceAccessory) => {
			expect(rows({ faceAccessory })).not.toEqual(bald);
		},
	);

	test("glasses are white, sunglasses black, same shape", () => {
		const eyeRows = (faceAccessory: "glasses" | "sunglasses") =>
			paintAvatar({ ...traits, faceAccessory })
				.toStrings({ white: "w", black: "k", subtext0: "a", peach: "s" })
				.slice(5, 7);
		expect(eyeRows("glasses")).toEqual([".....wwawwa.....", ".....wwswws....."]);
		expect(eyeRows("sunglasses")).toEqual([".....kkkkkk.....", ".....kkskks....."]);
	});

	test("robots have a taller head with vents", () => {
		const robot = paintAvatar({
			...traits,
			body: "robot",
			skin: { base: "subtext0", other: "overlay0" },
			eyes: { base: "surface0", other: "surface0" },
		});
		expect(robot.get(6, 2)).toBe("subtext0");
		expect(robot.toStrings({ subtext0: "q", overlay0: "v", surface0: "d" })[3]).toBe(
			"......vdvdv.....",
		);
		expect(robot.get(8, 8)).toBe("surface0");
	});
});

describe("poses", () => {
	const legsRows = (legs: Legs) =>
		paintAvatar(traits, { ...ANIMATIONS.idle.frames[0], legs })
			.toStrings(symbols)
			.slice(12);

	test("each legs pose has its own shape", () => {
		const all: Legs[] = ["stand", "strideA", "pass", "strideB", "tuck", "apart", "bent", "dash"];
		const shapes = all.map((legs) => legsRows(legs).join("|"));
		expect(new Set(shapes).size).toBe(shapes.length);
	});

	test("the idle bob sinks the upper body, the feet stay", () => {
		const [up, down] = ANIMATIONS.idle.frames.map((pose) => paintAvatar(traits, pose));
		expect(up.get(6, 3)).toBe("peach");
		expect(down.get(6, 3)).toBeNull();
		expect(down.get(6, 4)).toBe("peach");
		expect(down.get(7, 15)).toBe(up.get(7, 15));
	});

	test("no gap between shirt and pants when the body rises", () => {
		const pass = paintAvatar(traits, ANIMATIONS.run.frames[1]);
		for (let x = 7; x <= 9; x++) expect(pass.get(x, 12)).not.toBeNull();
	});

	test("shooting puts the hand forward (left) at gun height, with the body offset", () => {
		const idle = paintAvatarFrame(traits, withAction(ANIMATIONS.idle.frames[0], "shoot"));
		expect(idle.hand).toEqual({ x: 5, y: 10 });
		expect(idle.grid.get(5, 10)).toBe("peach");
		expect(idle.grid.get(6, 10)).toBe("green-dark");
		const bob = paintAvatarFrame(traits, withAction(ANIMATIONS.idle.frames[1], "shoot"));
		expect(bob.hand).toEqual({ x: 5, y: 11 });
		expect(bob.grid.get(5, 11)).toBe("peach");
	});

	test("hidden arms have no hand", () => {
		expect(paintAvatarFrame(traits, ANIMATIONS.idle.frames[0]).hand).toBeNull();
	});

	test("dead lies on the ground, head on the left", () => {
		const { grid, hand } = paintAvatarFrame(traits, ANIMATIONS.dead.frames[0]);
		expect(hand).toBeNull();
		const rows = grid.toStrings(symbols);
		expect(rows[15]).not.toBe("................");
		// 5 px tall: the head width
		expect(rows.filter((row) => row !== "................")).toHaveLength(5);
		// skin on the left, pants on the right
		expect(rows[13].indexOf("s")).toBeLessThan(rows[13].indexOf("p"));
	});
});

describe("paintAvatarSheet", () => {
	const sheet = paintAvatarSheet(rollTraits("sheet"));

	test("has a row per state and action, a column per frame", () => {
		expect(sheet.grid.height).toBe(AVATAR_STATES.length * AVATAR_ACTIONS.length * AVATAR_SIZE);
		expect(sheet.grid.width).toBe(4 * AVATAR_SIZE);
		for (const state of AVATAR_STATES) {
			for (const action of AVATAR_ACTIONS) {
				expect(sheet.frames[state][action]).toHaveLength(ANIMATIONS[state].frames.length);
			}
		}
	});

	test("frames are where the layout says, hands inside the frame", () => {
		for (const state of AVATAR_STATES) {
			for (const action of AVATAR_ACTIONS) {
				sheet.frames[state][action].forEach(({ x, y, hand }, i) => {
					const frame = paintAvatarFrame(
						sheet.traits,
						withAction(ANIMATIONS[state].frames[i], action),
					);
					frame.grid.forEach((px, py, pixel) => expect(sheet.grid.get(x + px, y + py)).toBe(pixel));
					expect(hand).toEqual(frame.hand);
					const inside = (v: number) => v >= 0 && v < AVATAR_SIZE;
					expect(hand === null || (inside(hand.x) && inside(hand.y))).toBe(true);
				});
			}
		}
	});

	test("actions give a hand everywhere but on the dead", () => {
		for (const state of AVATAR_STATES) {
			const hasHand = sheet.frames[state].shoot.map(({ hand }) => hand !== null);
			expect(hasHand.every((has) => has === (state !== "dead"))).toBe(true);
		}
	});
});

describe("drawAvatar", () => {
	test("clears what was drawn before", () => {
		const canvas = document.createElement("canvas");
		canvas.width = canvas.height = AVATAR_SIZE;
		const context = canvas.getContext("2d")!;
		const pixels = () => Array.from(context.getImageData(0, 0, AVATAR_SIZE, AVATAR_SIZE).data);
		drawAvatar(context, "abc");
		const abc = pixels();
		drawAvatar(context, "xyz");
		drawAvatar(context, "abc");
		expect(pixels()).toEqual(abc);
	});
});
