import { isFunctionNode } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { describeCallbackFromCall } from "../../../test-call";

export interface SuiteLevel {
	body: readonly ESTree.Node[];
	/** The `describe(...)` whose callback holds `body`; `null` at module level. */
	describeCall: ESTree.CallExpression | null;
}

/**
 * Every suite level around `call`, outermost first, down to the one that
 * holds it. `null` when the call, or any `describe` on the way, is not written
 * as its own statement directly in a `describe` callback body or the module:
 * a loop, a block, or a helper function leaves the level unknown.
 */
export function suiteLevels(call: ESTree.CallExpression): SuiteLevel[] | null {
	const level = directSuiteLevel(call);
	if (level === null) {
		return null;
	}

	if (level.describeCall === null) {
		return [level];
	}

	const outer = suiteLevels(level.describeCall);
	if (outer === null) {
		return null;
	}

	return [...outer, level];
}

function directSuiteLevel(call: ESTree.CallExpression): SuiteLevel | null {
	const statement = call.parent;
	if (statement.type !== "ExpressionStatement") {
		return null;
	}

	const container = statement.parent;
	if (container.type === "Program") {
		return { body: container.body, describeCall: null };
	}

	if (container.type !== "BlockStatement") {
		return null;
	}

	const callback = container.parent;
	if (!isFunctionNode(callback)) {
		return null;
	}

	const describeCall = callback.parent;
	if (describeCall.type !== "CallExpression" || describeCallbackFromCall(describeCall) !== callback) {
		return null;
	}

	return { body: container.body, describeCall };
}
