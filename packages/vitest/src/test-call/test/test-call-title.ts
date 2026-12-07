import { expressionArgument } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { isTestFactoryCall } from "./test-factory-call";
import { testFunctionName } from "./test-function-name";

export interface TestCallTitle {
	callee: "it" | "test";
	title: ESTree.Expression;
}

/**
 * The title argument of an `it` / `test` call, or null when this call is not a
 * titled test. Factory calls (`skipIf`, `runIf`, `each`, `for`) receive a
 * condition or table, not a title. `describe` is ignored.
 */
export function testCallTitle(node: ESTree.CallExpression): TestCallTitle | null {
	if (isTestFactoryCall(node)) {
		return null;
	}

	const callee = testFunctionName(node.callee);
	if (callee === null) {
		return null;
	}

	const title = expressionArgument(node.arguments[0]);
	if (title === null) {
		return null;
	}

	return { callee, title };
}
