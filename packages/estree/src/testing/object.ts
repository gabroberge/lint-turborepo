import type { ESTree } from "@oxlint/plugins";

export function object(...properties: ESTree.ObjectPropertyKind[]): ESTree.ObjectExpression {
	return { properties, type: "ObjectExpression" } as unknown as ESTree.ObjectExpression;
}
