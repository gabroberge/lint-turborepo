import type { FunctionNode } from "@gabroberge/oxlint-estree";
import { lastFunctionArgument } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { isBeforeEachCall } from "./is-before-each-call";

/** The setup written inline on a `beforeEach(...)` call, or null. A setup passed by reference is not written there. */
export function beforeEachCallback(node: ESTree.CallExpression): FunctionNode | null {
	if (!isBeforeEachCall(node)) {
		return null;
	}

	return lastFunctionArgument(node);
}
