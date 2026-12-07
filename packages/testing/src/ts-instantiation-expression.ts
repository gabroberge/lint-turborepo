import type { ESTree } from "@oxlint/plugins";

/** A bare `TSInstantiationExpression` node, `expression<>`, with no type arguments. */
export function tsInstantiationExpression(expression: ESTree.Expression): ESTree.TSInstantiationExpression {
	return {
		expression,
		type: "TSInstantiationExpression",
		typeArguments: { params: [], type: "TSTypeParameterInstantiation" }
	} as unknown as ESTree.TSInstantiationExpression;
}
