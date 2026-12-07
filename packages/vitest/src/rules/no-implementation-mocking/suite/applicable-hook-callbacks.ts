import type { FunctionNode } from "@gabroberge/oxlint-estree";
import { lastFunctionArgument, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { isBeforeEachCall } from "../../../test-call";
import type { SuiteLevel } from "./suite-levels";
import { suiteLevels } from "./suite-levels";

/**
 * The `beforeEach` callbacks that run before the test, in execution order:
 * module level first, then each enclosing `describe` outward in, each level in
 * source order. Empty when any level is unknown or has a `beforeEach(setup)`
 * passed by reference, so the test is judged on its own body only.
 */
export function applicableHookCallbacks(testCall: ESTree.CallExpression): FunctionNode[] {
	const levels = suiteLevels(testCall);
	if (levels === null) {
		return [];
	}

	const callbacks: FunctionNode[] = [];
	for (const level of levels) {
		const levelCallbacks = beforeEachCallbacks(level);
		if (levelCallbacks === null) {
			return [];
		}

		callbacks.push(...levelCallbacks);
	}

	return callbacks;
}

function beforeEachCallbacks(level: SuiteLevel): FunctionNode[] | null {
	const callbacks: FunctionNode[] = [];

	for (const statement of level.body) {
		if (statement.type !== "ExpressionStatement") {
			continue;
		}

		const call = unwrapExpression(statement.expression);
		if (call.type !== "CallExpression" || !isBeforeEachCall(call)) {
			continue;
		}

		const callback = lastFunctionArgument(call);
		if (callback === null) {
			return null;
		}

		callbacks.push(callback);
	}

	return callbacks;
}
