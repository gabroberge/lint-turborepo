import type { ESTree } from "@oxlint/plugins";

import { staticString } from "./static-string";

export interface StaticStringElement {
	element: ESTree.Expression;
	value: string;
}

/**
 * Every element of an array literal with its static string value, in order.
 * `null` when any element is a hole, a spread, or not a static string. An
 * empty array has no elements to reject.
 */
export function staticStringElements(array: ESTree.ArrayExpression): StaticStringElement[] | null {
	const elements: StaticStringElement[] = [];

	for (const element of array.elements) {
		if (element === null || element.type === "SpreadElement") {
			return null;
		}

		const value = staticString(element);
		if (value === null) {
			return null;
		}

		elements.push({ element, value });
	}

	return elements;
}
