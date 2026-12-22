import { isGlobalReference, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

/**
 * Whether `expression` is a call of the global `Symbol`, which creates a
 * value equal to no other. `Symbol.for(…)` is not one: two calls with the
 * same key return the same symbol.
 */
export function isSymbolCall(sourceCode: SourceCode, expression: ESTree.Expression): boolean {
	const node = unwrapExpression(expression);
	if (node.type !== "CallExpression" || node.callee.type !== "Identifier") {
		return false;
	}

	return node.callee.name === "Symbol" && isGlobalReference(sourceCode, node.callee);
}
