import type { ViteUserConfig } from "vitest/config";
import { defineConfig } from "vitest/config";

// Runs every package's own Vitest config as a project, so one run writes a single
// coverage map. Package tests import other packages through their built `dist`, so
// each source file is covered only by the specs of its own package.
const config: ViteUserConfig = defineConfig({
	test: {
		coverage: {
			include: ["packages/*/src/**/*.ts"],
			provider: "v8",
			reporter: ["json", "text-summary"]
		},
		projects: ["packages/*"]
	}
});

export default config;
