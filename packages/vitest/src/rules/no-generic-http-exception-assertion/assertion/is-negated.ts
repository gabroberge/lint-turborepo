import { nonComputedMemberName, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

export function isNegated(expression: ESTree.Expression): boolean {
	const unwrapped = unwrapExpression(expression);
	return unwrapped.type === "MemberExpression" && nonComputedMemberName(unwrapped) === "not";
}
