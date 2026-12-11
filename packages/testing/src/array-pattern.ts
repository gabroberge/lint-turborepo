import type { ESTree } from "@oxlint/plugins";

/** A bare `ArrayPattern` node, `[ … ]` on the binding side; `null` elements are holes. */
export function arrayPattern(
	elements: (ESTree.BindingPattern | ESTree.BindingRestElement | null)[] = []
): ESTree.ArrayPattern {
	return { elements, type: "ArrayPattern" } as unknown as ESTree.ArrayPattern;
}
