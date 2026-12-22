import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { packageRoot } from "../package-root";
import { compileWithSwc } from "./compile-with-swc";
import { compileWithTsc } from "./compile-with-tsc";
import type { ModuleFormat } from "./module-format";

interface FixtureBuild {
	compiler: "swc" | "tsc";
	format: ModuleFormat;
}

interface FixtureRun {
	status: number | null;
	stderr: string;
	stdout: string;
}

const COMPILERS = { swc: compileWithSwc, tsc: compileWithTsc };

const PACKAGE_TYPES = { commonjs: "commonjs", esm: "module" };

/**
 * What Node does with the `main.ts` of the fixture `directory`, once every
 * TypeScript file of the directory is compiled the way `build` says: its exit
 * status and what it wrote. The files import each other with a `.js`
 * extension, and the packages the plugin depends on.
 */
export function runFixture(directory: string, build: FixtureBuild): FixtureRun {
	// The compiled files resolve their packages from the plugin's `node_modules`.
	const cache = join(packageRoot, "node_modules/.cache");
	mkdirSync(cache, { recursive: true });

	const outDir = mkdtempSync(join(cache, "nest-runtime-"));

	try {
		writeFileSync(join(outDir, "package.json"), JSON.stringify({ type: PACKAGE_TYPES[build.format] }));
		COMPILERS[build.compiler](sourceFiles(directory), outDir, build.format);

		const run = spawnSync("node", ["main.js"], { cwd: outDir, encoding: "utf8" });

		return { status: run.status, stderr: run.stderr, stdout: run.stdout };
	} finally {
		rmSync(outDir, { force: true, recursive: true });
	}
}

function sourceFiles(directory: string): string[] {
	return readdirSync(directory)
		.filter((name) => name.endsWith(".ts"))
		.map((name) => join(directory, name));
}
