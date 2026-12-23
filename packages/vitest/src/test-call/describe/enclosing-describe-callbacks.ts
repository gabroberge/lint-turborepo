import type { FunctionNode } from "@gabroberge/oxlint-estree";
import { callbackCall, enclosingFunctions } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { describeCallbackFromCall } from "./describe-callback-from-call";

export interface DescribeCallback {
	call: ESTree.CallExpression;
	callback: FunctionNode;
}

/**
 * The `describe` callbacks that contain `node`, innermost first, with their
 * calls. Other functions in between, such as a helper that declares a
 * `describe`, are skipped. A factory call such as `describe.each(table)`
 * declares no suite.
 */
export function enclosingDescribeCallbacks(node: ESTree.Node): DescribeCallback[] {
	const describes: DescribeCallback[] = [];

	for (const callback of enclosingFunctions(node)) {
		const call = callbackCall(callback, describeCallbackFromCall);
		if (call !== null) {
			describes.push({ call, callback });
		}
	}

	return describes;
}
