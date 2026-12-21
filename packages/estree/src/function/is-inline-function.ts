import type { ESTree } from "@oxlint/plugins";

/**
 * Whether `node` is a function written inline as an expression: a function
 * expression or an arrow function. A declaration, a reference to a function
 * and a call are not. Wrappers are not stripped.
 */
export function isInlineFunction(
	node: ESTree.Node | null | undefined
): node is ESTree.ArrowFunctionExpression | ESTree.Function {
	return node?.type === "ArrowFunctionExpression" || node?.type === "FunctionExpression";
}
