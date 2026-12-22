import { unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import type { MetadataList } from "../model/metadata-list";

/**
 * The list a property value holds, each element read by `read`. A property
 * that is not set is a resolved empty list. A value that is not an array
 * literal is unresolved and empty; an array with a spread or a hole is
 * unresolved and keeps its other elements.
 */
export function readList<T>(
	value: ESTree.Expression | undefined,
	read: (element: ESTree.Expression) => T
): MetadataList<T> {
	if (value === undefined) {
		return { entries: [], resolved: true };
	}

	const array = unwrapExpression(value);
	if (array.type !== "ArrayExpression") {
		return { entries: [], resolved: false };
	}

	const elements = array.elements.flatMap((element) => {
		if (element === null || element.type === "SpreadElement") {
			return [];
		}

		return [element];
	});

	return {
		entries: elements.map((element) => read(element)),
		resolved: elements.length === array.elements.length
	};
}
