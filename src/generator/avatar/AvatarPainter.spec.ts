import { createCanvas } from "canvas";
import fs from "node:fs";
import path from "node:path";
import { afterAll, describe, expect, test } from "vitest";
import type { FlavorName } from "@catppuccin/palette";
import { gamePalette } from "../colors";
import { AVATAR_SIZE, drawAvatar, paintAvatar } from "./AvatarPainter";
import { rollTraits, type AvatarTraits } from "./traits";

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
