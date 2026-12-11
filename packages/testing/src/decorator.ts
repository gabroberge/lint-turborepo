import type { ESTree } from "@oxlint/plugins";

/** A bare `Decorator` node, `@expression`. */
export function decorator(expression: ESTree.Expression): ESTree.Decorator {
	return { expression, type: "Decorator" } as unknown as ESTree.Decorator;
}
