import { unwrapAwaitedExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { expectCallOfMatcher } from "../../../test-call";

/** The argument of `expect(value)` in a statement that applies a matcher to it. */
export function assertedValue(step: ESTree.Node): ESTree.Expression | null {
	if (step.type !== "ExpressionStatement") {
		return null;
	}

	const matcherCall = unwrapAwaitedExpression(step.expression);
	if (matcherCall.type !== "CallExpression") {
		return null;
	}

	const [value] = expectCallOfMatcher(matcherCall)?.arguments ?? [];
	if (value === undefined || value.type === "SpreadElement") {
		return null;
	}

	return value;
}
