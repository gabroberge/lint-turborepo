import type { ESTree } from "@oxlint/plugins";

/** A bare `AwaitExpression` node awaiting `argument`. */
export function awaitExpression(argument: ESTree.Expression): ESTree.AwaitExpression {
	return { argument, type: "AwaitExpression" } as unknown as ESTree.AwaitExpression;
}
