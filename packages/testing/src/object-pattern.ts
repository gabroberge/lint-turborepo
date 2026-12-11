import type { ESTree } from "@oxlint/plugins";

/** A bare `ObjectPattern` node, `{ … }` on the binding side. */
export function objectPattern(
	properties: (ESTree.BindingProperty | ESTree.BindingRestElement)[] = []
): ESTree.ObjectPattern {
	return { properties, type: "ObjectPattern" } as unknown as ESTree.ObjectPattern;
}
