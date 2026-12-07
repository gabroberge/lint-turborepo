import type { ESTree } from "@oxlint/plugins";

/** A bare `SpreadElement` node, `...argument`. */
export function spreadElement(argument: ESTree.Expression): ESTree.SpreadElement {
	return { argument, type: "SpreadElement" } as unknown as ESTree.SpreadElement;
}
