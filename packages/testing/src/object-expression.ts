import type { ESTree } from "@oxlint/plugins";

/** A bare `ObjectExpression` node. */
export function objectExpression(properties: ESTree.ObjectPropertyKind[] = []): ESTree.ObjectExpression {
	return { properties, type: "ObjectExpression" } as unknown as ESTree.ObjectExpression;
}
