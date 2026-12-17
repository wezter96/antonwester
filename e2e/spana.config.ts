import { defineConfig } from "spana-test";

export default defineConfig({
	flowDir: "./flows",
	platforms: ["web"],
	apps: {
		web: {
			url: "about:blank",
		},
	},
	defaults: {
		workers: 1,
		waitTimeout: 10000,
	},
	execution: {
		web: {
			engine: "cdp",
			headless: true,
			freshContextPerFlow: true,
		},
	},
	webServer: [
		{
			command: "bun e2e/server.mjs",
			url: "http://127.0.0.1:27416/",
			cwd: "..",
			timeout: 90000,
			reuseExistingServer: false,
		},
	],
});
