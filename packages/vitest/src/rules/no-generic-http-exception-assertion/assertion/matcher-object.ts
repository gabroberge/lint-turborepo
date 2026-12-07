import { nonComputedMemberName, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

export function matcherObject(node: ESTree.CallExpression, matchers: ReadonlySet<string>): ESTree.Expression | null {
	const callee = unwrapExpression(node.callee);
	if (callee.type !== "MemberExpression") {
		return null;
	}

	const matcher = nonComputedMemberName(callee);
	if (matcher === null || !matchers.has(matcher)) {
		return null;
	}

	return callee.object;
}
