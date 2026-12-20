import { createRequire } from "node:module";
import { defineConfig, devices } from "@playwright/test";

/**
 * E2E tests run on the host, the browsers run in the official Playwright docker image
 * (`playwright` service in docker-compose.yml, https://playwright.dev/docs/docker):
 * no browsers are installed on the host.
 *
 * On CI the whole job runs inside that same image (.github/workflows/playwright.yml),
 * so the browsers are launched directly, without the remote connection.
 */
const remoteBrowsers = !process.env.CI;

/** the browsers image must match the installed @playwright/test version */
const { version: playwrightVersion } = createRequire(import.meta.url)(
	"@playwright/test/package.json",
) as { version: string };

/** browsers server in the container */
const BROWSERS_URL = process.env.PW_BROWSERS_URL ?? "http://127.0.0.1:3000/";

/**
 * The app and the colyseus game server, on the same port: the client connects to the
 * game server at `ws://<page hostname>:4000`. 127.0.0.1, not localhost: the server only
 * listens on IPv4.
 */
const APP_URL = "http://127.0.0.1:4000";

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
	testDir: "./e2e",
	/* Run tests in files in parallel */
	fullyParallel: true,
	/* Fail the build on CI if you accidentally left test.only in the source code. */
	forbidOnly: !!process.env.CI,
	/* Retry on CI only */
	retries: process.env.CI ? 2 : 0,
	/* Opt out of parallel tests on CI. */
	workers: process.env.CI ? 1 : undefined,
	/* Reporter to use. See https://playwright.dev/docs/test-reporters */
	reporter: [["list"], ["html", { open: "never" }]],
	/* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
	use: {
		baseURL: APP_URL,

		/* connect to the browsers in the container instead of launching local ones */
		connectOptions: remoteBrowsers
			? {
					wsEndpoint: BROWSERS_URL.replace(/^http/, "ws"),
					// the browsers reach the host's localhost (the app) through the test runner
					exposeNetwork: "<loopback>",
				}
			: undefined,

		/* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
		trace: "on-first-retry",
	},

	/* Configure projects for major browsers */
	projects: [
		{
			name: "chromium",
			use: { ...devices["Desktop Chrome"] },
		},

		// multiplayer tests share the game server rooms: they only run in one project,
		// players of parallel runs would end up in the same lobby
		{
			name: "firefox",
			use: { ...devices["Desktop Firefox"] },
			testIgnore: "**/multiplayer/**",
		},

		{
			name: "webkit",
			use: { ...devices["Desktop Safari"] },
			testIgnore: "**/multiplayer/**",
		},
	],

	webServer: [
		...(remoteBrowsers
			? [
					{
						// the browsers server in docker. The first run pulls the image (~2 GB).
						command: "docker compose up playwright",
						url: BROWSERS_URL,
						env: { PLAYWRIGHT_VERSION: playwrightVersion },
						reuseExistingServer: true,
						timeout: 10 * 60 * 1000,
						// stopping a docker container needs SIGTERM, SIGKILL would leave it running
						gracefulShutdown: { signal: "SIGTERM" as const, timeout: 15_000 },
					},
				]
			: []),
		{
			// production build. Locally, a running `pnpm dev:server` is reused instead.
			command: "pnpm build && pnpm start",
			url: APP_URL,
			reuseExistingServer: !process.env.CI,
			timeout: 2 * 60 * 1000,
			stdout: "pipe",
		},
	],
});
