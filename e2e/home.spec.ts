import { expect, test } from "@playwright/test";

test.describe("Home page", () => {
	test.beforeEach(async ({ page }) => {
		await page.goto("/");
	});

	test("has the game title", async ({ page }) => {
		await expect(page).toHaveTitle(/OY/);
	});

	test("shows the main menu, in order", async ({ page }) => {
		await expect(page.getByRole("navigation").getByRole("link")).toHaveText([
			"Play",
			"Options",
			"About",
		]);
	});

	test("Play opens the join screen", async ({ page }) => {
		await page.getByRole("link", { name: "Play" }).click();
		await expect(page).toHaveURL(/\/join$/);
		await expect(page.getByLabel("Enter your name")).toBeVisible();
	});

	test("Options opens the options screen", async ({ page }) => {
		await page.getByRole("link", { name: "Options" }).click();
		await expect(page).toHaveURL(/\/options$/);
		await expect(page.getByRole("heading", { name: "Options" })).toBeVisible();
	});

	test("About opens the credits screen", async ({ page }) => {
		await page.getByRole("link", { name: "About" }).click();
		await expect(page).toHaveURL(/\/credits$/);
		await expect(page.getByRole("heading", { name: "Credits" })).toBeVisible();
	});

	test("menu links work with the keyboard", async ({ page }) => {
		const play = page.getByRole("link", { name: "Play" });
		await play.focus();
		await page.keyboard.press("Enter");
		await expect(page).toHaveURL(/\/join$/);
	});
});
