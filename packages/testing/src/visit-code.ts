import type { Context, Visitor } from "@oxlint/plugins";
import { Linter } from "eslint";

import { singleRuleConfig } from "./single-rule-config";

const linter = new Linter({ configType: "flat" });

/**
 * What `visit` collects while ESLint walks `code`, parsed as TypeScript, once.
 * For testing a helper that needs a real `sourceCode`, such as its scopes,
 * without writing a rule. Throws when the code does not parse, so that a typo
 * in a test's source cannot pass as "nothing collected".
 */
export function visitCode<T>(
	code: string,
	filename: string,
	visit: (context: Context, collect: (value: T) => void) => Visitor
): T[] {
	const collected: T[] = [];
	const config = singleRuleConfig(
		"test",
		"visit-code",
		{
			create(context) {
				return visit(context, (value) => {
					collected.push(value);
				});
			}
		},
		"error"
	);

	const fatal = linter.verify(code, [config], { filename }).find((message) => message.fatal === true);
	if (fatal !== undefined) {
		throw new Error(`visitCode: ${fatal.message}`);
	}

	return collected;
}
