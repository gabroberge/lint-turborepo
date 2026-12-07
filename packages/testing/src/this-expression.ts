import type { ESTree } from "@oxlint/plugins";

/** A bare `ThisExpression` node. */
export function thisExpression(): ESTree.ThisExpression {
	return { type: "ThisExpression" } as unknown as ESTree.ThisExpression;
}
