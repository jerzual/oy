/**
 * Visual checks: renders contact sheets to src/generator/avatar/__generated__ (git-ignored)
 * to look at after a change. The assertions only check that the files are written.
 *
 * - avatars.png: seeds (rows) × every frame of every state, without then with shooting
 * - avatars-flavors.png: seeds (columns) × the 4 catppuccin flavors (rows), idle
 * - avatars-reference.png: the 8 reference characters (docs/inspiration/darkworld_mini)
 *   above their closest painted version
 */
import { createCanvas, loadImage, type Canvas } from "canvas";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import type { FlavorName } from "@catppuccin/palette";
import { gameColorCss, type GameColorName } from "../colors";
import { AVATAR_SIZE, paintAvatarFrame } from "./AvatarPainter";
import type { PixelGrid } from "./PixelGrid";
import { ANIMATIONS, AVATAR_STATES, withAction, type AvatarAction } from "./poses";
import { rollTraits, type AvatarTraits, type ColorPair } from "./traits";

const OUT_DIR = path.join(__dirname, "__generated__");
const REFERENCE_DIR = path.join(__dirname, "../../../docs/inspiration/darkworld_mini");
const SCALE = 4;
const GAP = 4;
const BACKGROUND: GameColorName = "base";

/** A canvas of `columns` × `rows` cells of 16 px, `GAP` px apart, filled with the background. */
function cellCanvas(columns: number, rows: number, flavor: FlavorName = "mocha") {
	const cell = AVATAR_SIZE + GAP;
	const canvas = createCanvas(columns * cell + GAP, rows * cell + GAP);
	const context = canvas.getContext("2d") as unknown as CanvasRenderingContext2D;
	context.fillStyle = gameColorCss(BACKGROUND, flavor);
	context.fillRect(0, 0, canvas.width, canvas.height);
	const at = (column: number, row: number) => ({ x: GAP + column * cell, y: GAP + row * cell });
	return { canvas, context, at };
}

function save(canvas: Canvas, name: string): string {
	const out = createCanvas(canvas.width * SCALE, canvas.height * SCALE);
	const context = out.getContext("2d");
	context.imageSmoothingEnabled = false;
	context.drawImage(canvas, 0, 0, out.width, out.height);
	fs.mkdirSync(OUT_DIR, { recursive: true });
	const file = path.join(OUT_DIR, name);
	fs.writeFileSync(file, out.toBuffer("image/png"));
	return file;
}

const allFrames = (traits: AvatarTraits, action: AvatarAction): PixelGrid[] =>
	AVATAR_STATES.flatMap((state) =>
		ANIMATIONS[state].frames.map((base) => paintAvatarFrame(traits, withAction(base, action)).grid),
	);

const seeds = Array.from({ length: 12 }, (_, i) => String.fromCharCode(97 + i));

const pair = (base: GameColorName, other: GameColorName): ColorPair => ({ base, other });
const human = (traits: Partial<AvatarTraits>): AvatarTraits => ({
	body: "human",
	skin: pair("peach", "peach-dark"),
	eyeType: "dot",
	eyes: pair("base", "base"),
	hairStyle: "bald",
	hairColor: "peach-dark",
	headwear: "none",
	headwearColor: pair("mauve-dark", "mauve"),
	faceAccessory: "none",
	shirt: pair("green-dark", "green"),
	pants: "surface1",
	...traits,
});

/** The 8 characters of docs/inspiration/darkworld_mini, as traits (frame_0 … frame_7). */
const REFERENCES: readonly AvatarTraits[] = [
	human({ hairStyle: "long", hairColor: "yellow-dark", faceAccessory: "glasses" }),
	human({
		hairStyle: "spiky",
		eyeType: "bicolor",
		eyes: pair("green-dark", "green"),
		shirt: pair("sapphire-dark", "sapphire"),
		pants: "maroon-deep",
	}),
	human({ hairStyle: "short", faceAccessory: "beard", shirt: pair("red-dark", "red") }),
	human({
		body: "robot",
		skin: pair("subtext0", "overlay0"),
		eyeType: "vertical",
		eyes: pair("surface0", "surface0"),
		shirt: pair("overlay1", "subtext0"),
		pants: "surface0",
	}),
	human({
		hairStyle: "short",
		hairColor: "yellow-dark",
		headwear: "cap",
		shirt: pair("mauve-dark", "mauve"),
		pants: "blue-deep",
	}),
	human({ hairStyle: "sideTuft", shirt: pair("yellow-deep", "yellow-dark"), pants: "maroon-deep" }),
	human({
		skin: pair("peach-dark", "peach-deep"),
		eyeType: "vertical",
		shirt: pair("peach-dark", "peach"),
	}),
	human({
		skin: pair("yellow", "yellow-dark"),
		hairStyle: "long",
		hairColor: "surface0",
		headwear: "topHat",
		headwearColor: pair("surface0", "red-dark"),
		shirt: pair("lavender-dark", "lavender"),
		pants: "blue-deep",
	}),
];

describe("avatar visual checks", () => {
	test("avatars.png: every frame of a few seeds", () => {
		const columns = allFrames(rollTraits("a"), "none").length;
		const { canvas, context, at } = cellCanvas(columns * 2, seeds.length);
		seeds.forEach((seed, row) => {
			const traits = rollTraits(seed);
			[...allFrames(traits, "none"), ...allFrames(traits, "shoot")].forEach((grid, column) => {
				const { x, y } = at(column, row);
				grid.blit(context, x, y);
			});
		});
		expect(fs.existsSync(save(canvas, "avatars.png"))).toBe(true);
	});

	test("avatars-flavors.png: idle avatars in every flavor", () => {
		const flavors: FlavorName[] = ["mocha", "macchiato", "frappe", "latte"];
		const all = Array.from({ length: 26 }, (_, i) => String.fromCharCode(97 + i));
		const { canvas, context, at } = cellCanvas(all.length, flavors.length);
		flavors.forEach((flavor, row) => {
			// background of the row in its own flavor
			const { y } = at(0, row);
			context.fillStyle = gameColorCss(BACKGROUND, flavor);
			context.fillRect(0, y - GAP / 2, canvas.width, AVATAR_SIZE + GAP);
			all.forEach((seed, column) => {
				const { x } = at(column, row);
				paintAvatarFrame(rollTraits(seed)).grid.blit(context, x, y, flavor);
			});
		});
		expect(fs.existsSync(save(canvas, "avatars-flavors.png"))).toBe(true);
	});

	test("avatars-reference.png: reference characters above their painted version", async () => {
		const { canvas, context, at } = cellCanvas(REFERENCES.length, 2);
		for (const [i, traits] of REFERENCES.entries()) {
			const reference = await loadImage(path.join(REFERENCE_DIR, `frame_${i}.png`));
			const top = at(i, 0);
			context.drawImage(reference as unknown as CanvasImageSource, top.x, top.y);
			const bottom = at(i, 1);
			paintAvatarFrame(traits).grid.blit(context, bottom.x, bottom.y);
		}
		expect(fs.existsSync(save(canvas, "avatars-reference.png"))).toBe(true);
	});
});
