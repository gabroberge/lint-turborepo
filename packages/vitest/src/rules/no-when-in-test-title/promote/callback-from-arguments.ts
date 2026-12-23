import type { FunctionNode } from "@gabroberge/oxlint-estree";
import { expressionArgument, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { hasComment } from "../source/has-comment";

export interface TestCallbackSource {
	extraSource: string;
	node: FunctionNode;
}

/**
 * The callback written as the second argument of a titled test, plus any
 * trailing timeout source. Comments between the title and callback, or in
 * the extra argument, refuse the move.
 */
export function callbackFromArguments(source: string, testCall: ESTree.CallExpression): TestCallbackSource | null {
	const args = testCall.arguments;

	const titleArg = expressionArgument(args[0]);
	if (titleArg === null) {
		return null;
	}

	const callbackArg = expressionArgument(args[1]);
	if (callbackArg === null) {
		return null;
	}

	if (args.length < 2 || args.length > 3) {
		return null;
	}

	if (hasComment(source.slice(titleArg.range[1], callbackArg.range[0]))) {
		return null;
	}

	const unwrapped = unwrapExpression(callbackArg);
	if (unwrapped.type !== "ArrowFunctionExpression" && unwrapped.type !== "FunctionExpression") {
		return null;
	}

	if (args.length === 2) {
		return { extraSource: "", node: unwrapped };
	}

	const extra = expressionArgument(args[2]);
	if (extra === null) {
		return null;
	}

	const extraSource = source.slice(callbackArg.range[1], extra.range[1]);
	if (hasComment(extraSource)) {
		return null;
	}

	return { extraSource, node: unwrapped };
}
