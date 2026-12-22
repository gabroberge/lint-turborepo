import { nonComputedMemberName, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { Context, ESTree } from "@oxlint/plugins";

import { isContainer } from "./receiver/is-container";
import { reportToken } from "./report-token";
import { enhancerToken } from "./token/enhancer-token";

const LOOKUP_METHODS = new Set(["get", "resolve"]);

export function checkLookup(context: Context, node: ESTree.CallExpression): void {
	const callee = unwrapExpression(node.callee);
	if (callee.type !== "MemberExpression") {
		return;
	}

	const method = nonComputedMemberName(callee);
	if (method === null || !LOOKUP_METHODS.has(method)) {
		return;
	}

	const [argument] = node.arguments;
	const token = enhancerToken(context.sourceCode, argument);
	if (argument === undefined || token === null || !isContainer(context.sourceCode, callee.object)) {
		return;
	}

	reportToken(context, "lookup", argument, token);
}
