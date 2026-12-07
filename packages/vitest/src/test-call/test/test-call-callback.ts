import type { FunctionNode } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { testCallbackFromCall } from "./test-callback-from-call";
import { isTestFactoryCall } from "./test-factory-call";
import { testFunctionName } from "./test-function-name";

/**
 * The body of the test an `it` / `test` call defines, including modifiers and
 * `it.each(table)("title", body)`. The factory call `it.each(table)` itself
 * defines no test.
 */
export function testCallCallback(node: ESTree.CallExpression): FunctionNode | null {
	if (testFunctionName(node.callee) === null || isTestFactoryCall(node)) {
		return null;
	}

	return testCallbackFromCall(node);
}
