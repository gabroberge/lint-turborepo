import type { ViteUserConfig } from "vitest/config";
import { defineConfig } from "vitest/config";

const config: ViteUserConfig = defineConfig({
	test: {
		// Off unless a run asks for it with --coverage; each package then reports its own sources.
		coverage: {
			include: ["src/**/*.ts"],
			provider: "v8",
			reporter: ["json", "text-summary"]
		},
		environment: "node",
		globals: false,
		include: ["src/**/*.spec.ts"],
		isolate: false,
		// The packages are tested in parallel and the typed suites hold about 1 GB a worker: more workers
		// add memory without shortening the run. VITEST_MAX_WORKERS overrides it.
		maxWorkers: 4,
		passWithNoTests: true,
		pool: "threads",
		// The packages are tested in parallel: a test that compiles or starts a linter can then outlast the 5 s default.
		testTimeout: 30_000
	}
});

export default config;
