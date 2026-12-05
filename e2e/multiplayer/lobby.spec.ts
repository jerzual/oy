import { expect, test, type Browser, type BrowserContext, type Page } from "@playwright/test";

/**
 * Several players in the same lobby, each in its own BrowserContext: separate storage,
 * separate colyseus connection, like separate machines.
 *
 * Players join with `joinOrCreate("game")`, without room filters: every player ends in
 * the first open room. Tests in this file run one after the other, and only in one
 * browser project (see playwright.config.ts), so their players don't mix.
 */
test.describe.configure({ mode: "serial" });

interface Player {
	name: string;
	context: BrowserContext;
	page: Page;
}

let contexts: BrowserContext[] = [];

test.afterEach(async () => {
	await Promise.all(contexts.map((context) => context.close()));
	contexts = [];
});

/** a unique player name per run (the name input takes 8 characters) */
const playerName = (prefix: string) =>
	`${prefix}${Math.random().toString(36).slice(2, 7)}`.toUpperCase().slice(0, 8);

/** home → join screen → lobby, in a new browser context */
async function join(browser: Browser, name: string): Promise<Player> {
	const context = await browser.newContext();
	contexts.push(context);
	const page = await context.newPage();

	await page.goto("/");
	await page.getByRole("link", { name: "Play" }).click();
	await expect(page).toHaveURL(/\/join$/);

	await page.getByLabel("Enter your name").fill(name);
	await page.getByRole("button", { name: "Play" }).click();

	await expect(page).toHaveURL(/\/lobby$/);
	await expect(page.getByRole("heading", { name: "Lobby" })).toBeVisible();
	return { name, context, page };
}

const playerList = (page: Page) => page.getByRole("listitem");
const roomSeed = (page: Page) => page.getByText("Seed:").locator("strong");

test("players see each other in the lobby, in join order", async ({ browser }) => {
	const alice = await join(browser, playerName("A"));
	const bob = await join(browser, playerName("B"));
	const carol = await join(browser, playerName("C"));
	const players = [alice, bob, carol];
	const names = players.map((player) => player.name);

	// same room: every player sees the same seed
	const seed = await roomSeed(alice.page).textContent();
	expect(seed).toBeTruthy();
	for (const { page } of players) await expect(roomSeed(page)).toHaveText(seed!);

	// players already there see the newcomers (state patches), the last one to join sees
	// the players already there (initial state). Other players may be in the room too
	// (a reused dev server): only check ours are listed, in order.
	for (const { page } of players) {
		await expect(playerList(page)).toContainText(names);
		await expect(page.getByRole("heading", { name: /^Players \(\d+\)$/ })).toBeVisible();
	}
});

test("players see who leaves the lobby", async ({ browser }) => {
	const alice = await join(browser, playerName("A"));
	const bob = await join(browser, playerName("B"));
	await expect(playerList(alice.page)).toContainText([alice.name, bob.name]);

	// bob closes his browser: the server drops him from the room
	await bob.context.close();
	await expect(playerList(alice.page).filter({ hasText: bob.name })).toHaveCount(0);
	await expect(playerList(alice.page).filter({ hasText: alice.name })).toHaveCount(1);

	// a new player joining afterwards does not see bob either
	const carol = await join(browser, playerName("C"));
	await expect(playerList(carol.page)).toContainText([alice.name, carol.name]);
	await expect(playerList(carol.page).filter({ hasText: bob.name })).toHaveCount(0);
});

test("the lobby start button leads to the shared world", async ({ browser }) => {
	const alice = await join(browser, playerName("A"));
	const bob = await join(browser, playerName("B"));
	const seed = await roomSeed(alice.page).textContent();

	for (const { page } of [alice, bob]) {
		await page.getByRole("link", { name: "Start" }).click();
		await expect(page).toHaveURL(new RegExp(`/world/${seed}$`));
	}
});
