import { createCanvas } from "canvas";
import fs from "node:fs";
import path from "node:path";
import { afterAll, describe, expect, test } from "vitest";
import type { FlavorName } from "@catppuccin/palette";
import { gamePalette } from "../colors";
import { AVATAR_SIZE, drawAvatar, paintAvatar } from "./AvatarPainter";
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

const seeds = Array.from({ length: 26 }, (_, i) => String.fromCharCode(97 + i)); // a…z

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

	test.each(seeds)("seed %s stays in the frame and in the palette", (seed) => {
		const grid = paintAvatar(rollTraits(seed));
		expect([grid.width, grid.height]).toEqual([AVATAR_SIZE, AVATAR_SIZE]);
		const palette = gamePalette();
		for (const color of grid.colors()) expect(palette.has(color)).toBe(true);
		// feet on the last row
		expect(grid.get(7, 15)).not.toBeNull();
		expect(grid.get(9, 15)).not.toBeNull();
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

	test.each(["glasses", "shades", "beard", "earring"] as const)(
		"face accessory %s is drawn",
		(faceAccessory) => {
			expect(rows({ faceAccessory })).not.toEqual(bald);
		},
	);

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

// visual check: every seed (columns) in every flavor (rows), in src/generator/avatar/__generated__
afterAll(async () => {
	const flavors: FlavorName[] = ["mocha", "macchiato", "frappe", "latte"];
	const scale = 4;
	const sheet = createCanvas(seeds.length * AVATAR_SIZE, flavors.length * AVATAR_SIZE);
	const context = sheet.getContext("2d") as unknown as CanvasRenderingContext2D;
	flavors.forEach((flavor, row) =>
		seeds.forEach((seed, col) =>
			drawAvatar(context, seed, { flavor, x: col * AVATAR_SIZE, y: row * AVATAR_SIZE }),
		),
	);
	const out = createCanvas(sheet.width * scale, sheet.height * scale);
	const outContext = out.getContext("2d");
	outContext.imageSmoothingEnabled = false;
	outContext.drawImage(sheet, 0, 0, out.width, out.height);
	const dir = path.join(__dirname, "__generated__");
	fs.mkdirSync(dir, { recursive: true });
	fs.writeFileSync(path.join(dir, "avatars.png"), out.toBuffer("image/png"));
});
