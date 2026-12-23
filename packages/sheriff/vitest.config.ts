import type { ViteUserConfig } from "vitest/config";
import { defineConfig, mergeConfig } from "vitest/config";

import rootConfig from "../../vitest.config.ts";

const config: ViteUserConfig = mergeConfig(
	rootConfig,
	defineConfig({
		test: {
			globalSetup: ["./src/testing/ensure-plugin-build.ts"]
		}
	})
);

export default config;
