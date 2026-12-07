import type { ESTree } from "@oxlint/plugins";

/** A bare `ArrayExpression` node; `null` elements are holes. */
export function arrayExpression(elements: ESTree.ArrayExpressionElement[] = []): ESTree.ArrayExpression {
	return { elements, type: "ArrayExpression" } as unknown as ESTree.ArrayExpression;
}
