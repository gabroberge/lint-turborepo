import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { oxlintBin } from "./oxlint-bin";
import { oxlintConfig } from "./oxlint-config";
import { packageRoot } from "./package-root";

interface OxlintReport {
	diagnostics: { message: string }[];
}

/**
 * The messages Oxlint reports for `file`, linted where it is, when only
 * `rule` of the JS plugin at `plugin` is on. Throws what Oxlint printed when
 * that is not its JSON report.
 */
export function oxlintMessages(plugin: string, rule: string, file: string): string[] {
	return withTemporaryDirectory(
		tmpdir(),
		{ "oxlint.config.json": oxlintConfig(plugin, { [rule]: "error" }) },
		(directory) => {
			const run = spawnSync(oxlintBin(), ["-c", join(directory, "oxlint.config.json"), "-f", "json", file], {
				cwd: packageRoot,
				encoding: "utf8"
			});

			return report(run.stdout, run.stderr).diagnostics.map((diagnostic) => diagnostic.message);
		}
	);
}

function report(stdout: string, stderr: string): OxlintReport {
	try {
		return JSON.parse(stdout) as OxlintReport;
	} catch {
		throw new Error(`oxlintMessages: ${stdout}${stderr}`);
	}
}
