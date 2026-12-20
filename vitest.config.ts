import react from "@vitejs/plugin-react";
import { defineConfig, configDefaults } from "vitest/config";
import { readFileSync } from "node:fs";

export default defineConfig({
	plugins: [react({ exclude: [/node_modules/, /src\/server\//] })],
	test: {
		environment: "jsdom",
		environmentOptions: {
			jsdom: { html: readFileSync("index.html").toString() },
		},
		exclude: [...configDefaults.exclude, "e2e/**/*.ts"],
	},
});
