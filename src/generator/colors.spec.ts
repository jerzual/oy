import { describe, expect, test } from "vitest";
import { flavors } from "@catppuccin/palette";
import {
	ACCENTS,
	fromReference,
	gameColor,
	gameColorCss,
	gamePalette,
	nearestGameColor,
} from "./colors";

describe("colors", () => {
	test("palette has every catppuccin color, 2 ramps per accent, white and black", () => {
		expect(gamePalette("mocha").size).toBe(26 + ACCENTS.length * 2 + 2);
	});

	test("white and black are pure and the same in every flavor", () => {
		for (const flavor of ["latte", "frappe", "macchiato", "mocha"] as const) {
			expect(gameColorCss("white", flavor)).toBe("#ffffff");
			expect(gameColorCss("black", flavor)).toBe("#000000");
		}
	});

	test("catppuccin colors are kept as is", () => {
		expect(gameColorCss("green", "mocha")).toBe(flavors.mocha.colors.green.hex);
		expect(gameColorCss("crust", "latte")).toBe(flavors.latte.colors.crust.hex);
	});

	test("ramps are the accent mixed with black, like the UI lip shade", () => {
		// mocha green #a6e3a1 × 0.65 / × 0.4
		expect(gameColor("green-dark", "mocha")).toBe(0x6c9469);
		expect(gameColor("green-deep", "mocha")).toBe(0x425b40);
	});

	test("ramps get darker in every flavor", () => {
		for (const flavor of ["latte", "frappe", "macchiato", "mocha"] as const) {
			const lum = (hex: number) => ((hex >> 16) & 0xff) + ((hex >> 8) & 0xff) + (hex & 0xff);
			expect(lum(gameColor("red-dark", flavor))).toBeLessThan(lum(gameColor("red", flavor)));
			expect(lum(gameColor("red-deep", flavor))).toBeLessThan(lum(gameColor("red-dark", flavor)));
		}
	});

	test("nearest color of a palette color is itself", () => {
		expect(nearestGameColor(gameColor("peach-deep"))).toBe("peach-deep");
	});

	test("reference colors map to stable names", () => {
		expect(fromReference(0x000000)).toBe("crust");
		expect(fromReference(0x268d11)).toMatch(/^green/); // reference shirt green
		expect(fromReference(0xffc39f)).toBe("peach"); // reference skin
		expect(fromReference(0x268d11)).toBe(fromReference(0x268d11));
	});
});
