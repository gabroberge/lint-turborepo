import type { ESTree } from "@oxlint/plugins";

import { staticKey } from "../name/static-key";
import { parentOf } from "../traverse/parent-of";
import { unwrapExpression } from "../unwrap/unwrap-expression";

/**
 * The static key of the object property whose array literal lists `node` as
 * an element: `imports` for `X` in `{ imports: [X] }`. Transparent wrappers
 * such as parentheses or `as` are crossed around the element and around the
 * array. `null` anywhere else, a spread element and a computed key included.
 * Found through `parent`.
 */
export function arrayPropertyKey(node: ESTree.Node): string | null {
	const array = outermostWrapper(node).parent;
	if (array?.type !== "ArrayExpression") {
		return null;
	}

	const value = outermostWrapper(array);
	const property = value.parent;
	if (property?.type !== "Property" || property.computed || property.value !== value) {
		return null;
	}

	return staticKey(property.key);
}

function outermostWrapper(node: ESTree.Node): ESTree.Node {
	let current = node;
	let parent = parentOf(current);

	while (parent !== null && unwrapExpression(parent) === node) {
		current = parent;
		parent = parentOf(current);
	}

	return current;
}
