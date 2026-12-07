import { Linter } from "eslint";
import tseslint from "typescript-eslint";

import plugin from "../../../index";
import { ruleSeverityAndOptions } from "./rule-severity-and-options";

export interface LintCase {
	code: string;
	name: string;
	options?: [RuleOptions];
}

export interface RuleOptions {
	methodOrder?: string[];
}

const linter = new Linter({ configType: "flat" });

export function lintWithEslint(testCase: LintCase): { fixed: boolean; messages: unknown[]; output: string } {
	const ruleConfig = ruleSeverityAndOptions(testCase.options);

	return linter.verifyAndFix(
		testCase.code,
		[
			{
				files: ["**/*.ts"],
				languageOptions: {
					parser: tseslint.parser,
					sourceType: "module"
				},
				plugins: {
					nestjs: plugin as never
				},
				rules: {
					"nestjs/ordered-routes": ruleConfig
				}
			}
		],
		{ filename: "controller.ts" }
	);
}
