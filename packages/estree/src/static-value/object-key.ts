import type { ESTree } from "@oxlint/plugins";

import { propertyKey } from "./property-key";

/**
 * Properties are kept in written order: key order is part of the entry, so
 * the same properties written in another order are a different entry.
 */
export function objectKey(node: ESTree.ObjectExpression, undefinedIsGlobal: boolean): string | null {
	const keys: string[] = [];

	for (const property of node.properties) {
		const key = propertyKey(property, undefinedIsGlobal);
		if (key === null) {
			return null;
		}

		keys.push(key);
	}

	return `{${keys.join(",")}}`;
}
