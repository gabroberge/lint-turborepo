import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

import { ensurePackageBuild } from "./ensure-package-build";
import { oxlintBin } from "./oxlint-bin";

export interface OxlintRun {
	status: number | null;
	stdout: string;
}

export interface OxlintRunOptions {
	/** The command-line arguments after the config: the files to lint, and flags such as `--fix` or `-f json`. */
	args: readonly string[];
	/** Where Oxlint runs and where its config is written. */
	directory: string;
	rules: Readonly<Record<string, unknown>>;
}

const categoriesOff = {
	correctness: "off",
	nursery: "off",
	pedantic: "off",
	perf: "off",
	restriction: "off",
	style: "off",
	suspicious: "off"
};

/**
 * Run Oxlint with the built plugin of the package in `packageRoot`, building it first if needed. Only `rules` are on:
 * every category of Oxlint's own rules is off.
 */
export function runOxlint(packageRoot: string, { args, directory, rules }: OxlintRunOptions): OxlintRun {
	const config = join(directory, ".oxlintrc.json");

	ensurePackageBuild(packageRoot);
	writeFileSync(
		config,
		JSON.stringify({ categories: categoriesOff, jsPlugins: [join(packageRoot, "dist/index.mjs")], rules })
	);

	const { status, stdout } = spawnSync(oxlintBin(packageRoot), ["-c", config, ...args], {
		cwd: directory,
		encoding: "utf8"
	});

	return { status, stdout };
}
