import { lintFile, pluginConfig } from "@gabroberge/oxlint-testing";
import sheriffPlugin from "@softarc/eslint-plugin-sheriff";
import type { ESLint } from "eslint";

import plugin from "../index";

/** One message of the rule under test. */
export interface Report {
	line: number;
	message: string;
}

/** What this plugin and Sheriff's own plugin report for the same file. */
export interface Reports {
	ours: Report[];
	sheriff: Report[];
}

/** Lint `file`, as written on disk, with the rule named `rule` of this plugin and of Sheriff's plugin. */
export function lintWithBoth(file: string, rule: string): Reports {
	const lint = (namespace: string, eslintPlugin: ESLint.Plugin): Report[] =>
		lintFile(file, [pluginConfig(namespace, eslintPlugin, { [rule]: "error" })]).map(({ line, message }) => ({
			line,
			message
		}));

	return {
		ours: lint("sheriff", plugin as unknown as ESLint.Plugin),
		sheriff: lint("@softarc/sheriff", sheriffPlugin as unknown as ESLint.Plugin)
	};
}
