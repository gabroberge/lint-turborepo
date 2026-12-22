import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

import { packageRoot } from "./package-root";

/**
 * Vitest global setup: builds the plugin when `dist` is missing, once and
 * before any spec file runs, since spec files that lint with Oxlint run in
 * parallel and all load the same `dist`.
 */
export function setup(): void {
	const dist = join(packageRoot, "dist/index.mjs");
	if (existsSync(dist)) {
		return;
	}

	const build = spawnSync("bun", ["run", "build"], { cwd: packageRoot, encoding: "utf8" });
	if (build.status !== 0) {
		throw new Error(build.stderr || build.stdout);
	}
}
