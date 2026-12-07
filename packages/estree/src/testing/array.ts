import type { ESTree } from "@oxlint/plugins";

export function array(...elements: ESTree.ArrayExpressionElement[]): ESTree.ArrayExpression {
	return { elements, type: "ArrayExpression" } as unknown as ESTree.ArrayExpression;
}
