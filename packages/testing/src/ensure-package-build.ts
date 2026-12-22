import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

/**
 * Builds the package at `packageRoot` with its `build` script when its
 * `dist/index.mjs` is missing, and throws with the build's output when it
 * fails. Meant for a Vitest global setup, which runs once and before any
 * spec file: spec files that load the built package run in parallel and all
 * read the same `dist`.
 */
export function ensurePackageBuild(packageRoot: string): void {
	if (existsSync(join(packageRoot, "dist/index.mjs"))) {
		return;
	}

	const build = spawnSync("bun", ["run", "build"], { cwd: packageRoot, encoding: "utf8" });

	if (build.status !== 0) {
		throw new Error(build.stderr || build.stdout);
	}
}
