import { describe, expect, test } from "vitest";
import { gameColor } from "../colors";
import { PixelGrid } from "./PixelGrid";

const symbols = { red: "r", green: "g", blue: "b" } as const;

describe("PixelGrid", () => {
	test("starts transparent", () => {
		const grid = new PixelGrid(3, 2);
		expect(grid.toStrings()).toEqual(["...", "..."]);
		expect(grid.colors().size).toBe(0);
	});

	test("set / get, out of bounds is ignored", () => {
		const grid = new PixelGrid(2);
		grid.set(1, 0, "red").set(-1, 0, "red").set(2, 0, "red").set(0, 5, "red");
		expect(grid.get(1, 0)).toBe("red");
		expect(grid.get(5, 5)).toBeNull();
		expect(grid.toStrings(symbols)).toEqual([".r", ".."]);
	});

	test("counts the colored pixels written outside", () => {
		const grid = new PixelGrid(2).set(0, 0, "red").set(2, 0, "red").set(-1, 0, null);
		expect(grid.clipped).toBe(1);
		expect(new PixelGrid(2).set(0, 0, "red").shift(-1, 0).clipped).toBe(1);
	});

	test("rect is clipped to the grid", () => {
		const grid = new PixelGrid(4, 3).rect(2, 1, 5, 5, "green");
		expect(grid.toStrings(symbols)).toEqual(["....", "..gg", "..gg"]);
	});

	test("stamp draws a template, unknown characters are skipped", () => {
		const grid = new PixelGrid(3).rect(0, 0, 3, 3, "blue");
		grid.stamp(0, 0, ["r.r", ".g", "x"], { r: "red", g: "green", x: null });
		expect(grid.toStrings(symbols)).toEqual(["rbr", "bgb", ".bb"]);
	});

	test("draw skips transparent pixels", () => {
		const top = new PixelGrid(2).set(0, 0, "red");
		const grid = new PixelGrid(3).rect(0, 0, 3, 3, "blue").draw(top, 1, 1);
		expect(grid.toStrings(symbols)).toEqual(["bbb", "brb", "bbb"]);
	});

	test("mirror flips horizontally", () => {
		const grid = new PixelGrid(3, 1).set(0, 0, "red").set(1, 0, "green");
		expect(grid.mirror().toStrings(symbols)).toEqual([".gr"]);
	});

	test("rotate90 swaps width and height", () => {
		// r g
		// b .
		// . .
		const grid = new PixelGrid(2, 3).set(0, 0, "red").set(1, 0, "green").set(0, 1, "blue");
		const cw = grid.rotate90();
		expect([cw.width, cw.height]).toEqual([3, 2]);
		expect(cw.toStrings(symbols)).toEqual([".br", "..g"]);
		expect(grid.rotate90(false).toStrings(symbols)).toEqual(["g..", "rb."]);
		expect(cw.rotate90(false).toStrings(symbols)).toEqual(grid.toStrings(symbols));
	});

	test("shift moves pixels and drops the ones pushed out", () => {
		const grid = new PixelGrid(3, 1).set(0, 0, "red").set(2, 0, "green");
		expect(grid.shift(1, 0).toStrings(symbols)).toEqual([".r."]);
	});

	test("colors lists the used colors", () => {
		const grid = new PixelGrid(2).set(0, 0, "red").set(1, 1, "red").set(1, 0, "peach-dark");
		expect([...grid.colors()].sort()).toEqual(["peach-dark", "red"]);
	});

	test("blit paints the flavor colors and leaves transparent pixels", () => {
		const canvas = document.createElement("canvas");
		canvas.width = 2;
		canvas.height = 1;
		const context = canvas.getContext("2d")!;
		new PixelGrid(2, 1).set(1, 0, "green").blit(context, 0, 0, "latte");
		const data = context.getImageData(0, 0, 2, 1).data;
		const latteGreen = gameColor("green", "latte");
		expect(Array.from(data.slice(0, 4))).toEqual([0, 0, 0, 0]);
		expect(Array.from(data.slice(4, 8))).toEqual([
			(latteGreen >> 16) & 0xff,
			(latteGreen >> 8) & 0xff,
			latteGreen & 0xff,
			255,
		]);
	});
});
