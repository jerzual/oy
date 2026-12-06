import type { FlavorName } from "@catppuccin/palette";
import { DEFAULT_FLAVOR, gameColorCss, type GameColorName } from "../colors";

/** A pixel: a game color name, or `null` for transparent. */
export type Pixel = GameColorName | null;

/** Maps template characters to pixels, see `PixelGrid.stamp`. */
export type Legend = Readonly<Record<string, Pixel>>;

/**
 * A small grid of game color names, painted without any canvas, then resolved to a
 * flavor and drawn with `blit`. Out of bounds writes are ignored, so parts can be
 * drawn partly outside the frame.
 */
export class PixelGrid {
	private readonly pixels: Pixel[];

	/** Number of colored pixels written outside the grid (and lost), to catch clipped art in tests. */
	clipped = 0;

	constructor(
		readonly width: number,
		readonly height: number = width,
	) {
		this.pixels = Array.from<Pixel>({ length: width * height }).fill(null);
	}

	private inside(x: number, y: number) {
		return (
			Number.isInteger(x) &&
			Number.isInteger(y) &&
			x >= 0 &&
			y >= 0 &&
			x < this.width &&
			y < this.height
		);
	}

	get(x: number, y: number): Pixel {
		return this.inside(x, y) ? this.pixels[y * this.width + x] : null;
	}

	set(x: number, y: number, pixel: Pixel): this {
		if (this.inside(x, y)) this.pixels[y * this.width + x] = pixel;
		else if (pixel !== null) this.clipped++;
		return this;
	}

	/** Fills a `w`×`h` rectangle whose top-left corner is (`x`, `y`). */
	rect(x: number, y: number, w: number, h: number, pixel: Pixel): this {
		for (let dy = 0; dy < h; dy++) {
			for (let dx = 0; dx < w; dx++) this.set(x + dx, y + dy, pixel);
		}
		return this;
	}

	/**
	 * Draws a string template, one string per row, top-left corner at (`x`, `y`).
	 * Characters missing from the legend (e.g. `.`) are skipped, so they keep what is below.
	 */
	stamp(x: number, y: number, rows: readonly string[], legend: Legend): this {
		rows.forEach((row, dy) => {
			[...row].forEach((char, dx) => {
				if (char in legend) this.set(x + dx, y + dy, legend[char]);
			});
		});
		return this;
	}

	/** Draws another grid on top of this one; its transparent pixels are skipped. */
	draw(other: PixelGrid, x = 0, y = 0): this {
		other.forEach((px, py, pixel) => {
			if (pixel !== null) this.set(x + px, y + py, pixel);
		});
		return this;
	}

	forEach(callback: (x: number, y: number, pixel: Pixel) => void): void {
		for (let y = 0; y < this.height; y++) {
			for (let x = 0; x < this.width; x++) callback(x, y, this.pixels[y * this.width + x]);
		}
	}

	/** Copy flipped horizontally. */
	mirror(): PixelGrid {
		const out = new PixelGrid(this.width, this.height);
		this.forEach((x, y, pixel) => out.set(this.width - 1 - x, y, pixel));
		return out;
	}

	/** Copy rotated by 90°, clockwise by default; width and height are swapped. */
	rotate90(clockwise = true): PixelGrid {
		const out = new PixelGrid(this.height, this.width);
		this.forEach((x, y, pixel) => {
			if (clockwise) out.set(this.height - 1 - y, x, pixel);
			else out.set(y, this.width - 1 - x, pixel);
		});
		return out;
	}

	/** Copy moved by (`dx`, `dy`), pixels pushed out of the grid are lost. */
	shift(dx: number, dy: number): PixelGrid {
		return new PixelGrid(this.width, this.height).draw(this, dx, dy);
	}

	/** Every color used, without transparent. */
	colors(): Set<GameColorName> {
		const used = new Set<GameColorName>();
		for (const pixel of this.pixels) if (pixel !== null) used.add(pixel);
		return used;
	}

	/** Rows as strings, one character per pixel, for tests and debugging. */
	toStrings(symbols: Readonly<Partial<Record<GameColorName, string>>> = {}, empty = "."): string[] {
		const rows: string[] = [];
		for (let y = 0; y < this.height; y++) {
			let row = "";
			for (let x = 0; x < this.width; x++) {
				const pixel = this.pixels[y * this.width + x];
				row += pixel === null ? empty : (symbols[pixel] ?? "#");
			}
			rows.push(row);
		}
		return rows;
	}

	/**
	 * Draws the grid on a canvas, one 1×1 rect per pixel, colors resolved for `flavor`.
	 * Transparent pixels are left untouched.
	 */
	blit(context: CanvasRenderingContext2D, x = 0, y = 0, flavor: FlavorName = DEFAULT_FLAVOR): void {
		this.forEach((px, py, pixel) => {
			if (pixel === null) return;
			context.fillStyle = gameColorCss(pixel, flavor);
			context.fillRect(x + px, y + py, 1, 1);
		});
	}
}
