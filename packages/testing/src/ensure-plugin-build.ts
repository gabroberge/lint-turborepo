import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

/**
 * Build the plugin package in `packageRoot` unless `dist/index.mjs` exists, for tests that load it into Oxlint.
 *
 * An existing build is not rebuilt, even when the sources are newer.
 */
export function ensurePluginBuild(packageRoot: string): void {
	if (existsSync(join(packageRoot, "dist/index.mjs"))) {
		return;
	}

	const build = spawnSync("bun", ["run", "build"], { cwd: packageRoot, encoding: "utf8" });

	if (build.status !== 0) {
		throw new Error(build.stderr || build.stdout);
	}
}
