import { ensurePluginBuild, oxlintBin } from "@gabroberge/oxlint-testing";
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

import { packageRoot } from "./package-root";

/** One Oxlint message: the rule, as Oxlint names it, the line and the text. */
export interface OxlintReport {
	code: string;
	line: number;
	message: string;
}

interface OxlintDiagnostic {
	code: string;
	labels: { span: { line: number } }[];
	message: string;
}

/** Lint `files` of the project in `root` with Oxlint and the built plugin, all three rules on. */
export function lintWithOxlint(root: string, files: readonly string[]): OxlintReport[] {
	const config = join(root, ".oxlintrc.json");

	ensurePluginBuild(packageRoot);
	writeFileSync(
		config,
		JSON.stringify({
			categories: { correctness: "off" },
			jsPlugins: [join(packageRoot, "dist/index.mjs")],
			rules: {
				"sheriff/deep-import": "error",
				"sheriff/dependency-rule": "error",
				"sheriff/encapsulation": "error"
			}
		})
	);

	const result = spawnSync(oxlintBin(packageRoot), ["-c", config, "-f", "json", ...files], {
		cwd: root,
		encoding: "utf8"
	});
	const { diagnostics } = JSON.parse(result.stdout) as { diagnostics: OxlintDiagnostic[] };

	return diagnostics.map((diagnostic) => ({
		code: diagnostic.code,
		line: diagnostic.labels[0]?.span.line ?? 0,
		message: diagnostic.message
	}));
}
