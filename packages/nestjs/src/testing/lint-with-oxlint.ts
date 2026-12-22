import { ruleEntry } from "@gabroberge/oxlint-testing";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { oxlintBin } from "./oxlint-bin";
import { packageRoot } from "./package-root";

interface OxlintResult {
	output: string;
	status: number | null;
}

/**
 * What Oxlint does with `code` when only `nestjs/<rule>` is on, at `error`:
 * its exit status, and the code once `--fix` is applied. It loads the built
 * plugin from `dist`, so the package must be built from the current sources.
 */
export function lintWithOxlint(rule: string, code: string, options?: readonly unknown[]): OxlintResult {
	const directory = mkdtempSync(join(tmpdir(), "nestjs-oxlint-"));
	const file = join(directory, "source.ts");
	const config = join(directory, "oxlint.config.json");

	writeFileSync(file, code);
	writeFileSync(
		config,
		JSON.stringify({
			categories: {
				correctness: "off",
				nursery: "off",
				pedantic: "off",
				perf: "off",
				restriction: "off",
				style: "off",
				suspicious: "off"
			},
			jsPlugins: [join(packageRoot, "dist/index.mjs")],
			rules: {
				[`nestjs/${rule}`]: ruleEntry(options)
			}
		})
	);

	try {
		const result = spawnSync(oxlintBin(), ["-c", config, file, "--fix"], {
			cwd: packageRoot,
			encoding: "utf8"
		});
		return { output: readFileSync(file, "utf8"), status: result.status };
	} finally {
		rmSync(directory, { force: true, recursive: true });
	}
}
