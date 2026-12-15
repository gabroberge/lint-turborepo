import { createFileTree, ruleEntry, runOxlint } from "@gabroberge/oxlint-testing";
import { readFileSync } from "node:fs";

import { packageRoot } from "./package-root";

interface OxlintResult {
	output: string;
	status: number | null;
}

/**
 * What Oxlint does with `code` when only `nestjs/<rule>` is on, at `error`:
 * its exit status, and the code once `--fix` is applied.
 */
export function lintWithOxlint(rule: string, code: string, options?: readonly unknown[]): OxlintResult {
	const tree = createFileTree({ "source.ts": code });

	try {
		const { status } = runOxlint(packageRoot, {
			args: ["source.ts", "--fix"],
			directory: tree.root,
			rules: { [`nestjs/${rule}`]: ruleEntry(options) }
		});

		return { output: readFileSync(tree.path("source.ts"), "utf8"), status };
	} finally {
		tree.remove();
	}
}
