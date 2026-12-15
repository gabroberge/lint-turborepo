import { runOxlint } from "@gabroberge/oxlint-testing";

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
	const { stdout } = runOxlint(packageRoot, {
		args: ["-f", "json", ...files],
		directory: root,
		rules: {
			"sheriff/deep-import": "error",
			"sheriff/dependency-rule": "error",
			"sheriff/encapsulation": "error"
		}
	});
	const { diagnostics } = JSON.parse(stdout) as { diagnostics: OxlintDiagnostic[] };

	return diagnostics.map((diagnostic) => ({
		code: diagnostic.code,
		line: diagnostic.labels[0]?.span.line ?? 0,
		message: diagnostic.message
	}));
}
