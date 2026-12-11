import {
	expressionArgument,
	identifierName,
	nonComputedMemberName,
	unwrapAwaitedExpression
} from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

export function instanceOfClass(call: ESTree.CallExpression): string | null {
	const callee = unwrapAwaitedExpression(call.callee);
	if (callee.type !== "MemberExpression" || nonComputedMemberName(callee) !== "toBeInstanceOf") {
		return null;
	}

	const argument = expressionArgument(call.arguments[0]);
	if (argument === null) {
		return null;
	}

	return identifierName(unwrapAwaitedExpression(argument));
}
