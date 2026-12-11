import type { ESTree } from "@oxlint/plugins";

/** A bare binding `RestElement` node, `...argument`. */
export function restElement(argument: ESTree.BindingPattern): ESTree.BindingRestElement {
	return { argument, type: "RestElement" } as unknown as ESTree.BindingRestElement;
}
