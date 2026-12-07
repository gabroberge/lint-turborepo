import { expressionArgument, nonComputedMemberName, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/**
 * `expect(value).toBeDefined()` with no extra arguments, optional chaining,
 * computed access, or spread. The title is not read. Transparent wrappers
 * around the call or the value still match.
 */
export function isToBeDefinedAssertion(expression: ESTree.Expression): boolean {
	const call = unwrapExpression(expression);
	if (call.type !== "CallExpression" || call.arguments.length !== 0 || call.optional) {
		return false;
	}

	const callee = unwrapExpression(call.callee);
	if (callee.type !== "MemberExpression" || callee.optional || nonComputedMemberName(callee) !== "toBeDefined") {
		return false;
	}

	const expectCall = unwrapExpression(callee.object);
	if (expectCall.type !== "CallExpression" || expectCall.optional || expectCall.arguments.length !== 1) {
		return false;
	}

	if (expressionArgument(expectCall.arguments[0]) === null) {
		return false;
	}

	const expectCallee = unwrapExpression(expectCall.callee);
	return expectCallee.type === "Identifier" && expectCallee.name === "expect";
}
