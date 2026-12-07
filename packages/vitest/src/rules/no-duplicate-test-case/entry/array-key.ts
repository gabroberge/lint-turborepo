import type { ESTree } from "@oxlint/plugins";

import { entryKey } from "./entry-key";

/** A hole or spread makes the whole array non-comparable. */
export function arrayKey(node: ESTree.ArrayExpression, undefinedIsGlobal: boolean): string | null {
	const keys: string[] = [];

	for (const element of node.elements) {
		const key = entryKey(element, undefinedIsGlobal);
		if (key === null) {
			return null;
		}

		keys.push(key);
	}

	return `[${keys.join(",")}]`;
}
