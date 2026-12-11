import { identifierName, nonComputedMemberName, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/**
 * True for `vi.spyOn(...)`. Not `jest.spyOn`, a renamed `vi`, `vi["spyOn"]`,
 * or `vi?.spyOn`.
 */
export function isViSpyOn(node: ESTree.CallExpression): boolean {
	const callee = unwrapExpression(node.callee);
	return (
		callee.type === "MemberExpression" &&
		!callee.optional &&
		identifierName(callee.object) === "vi" &&
		nonComputedMemberName(callee) === "spyOn"
	);
}
