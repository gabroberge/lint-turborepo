import type { ESTree } from "@oxlint/plugins";

import { staticValueKey } from "./static-value-key";

/** A hole or spread makes the whole array non-comparable. */
export function arrayKey(node: ESTree.ArrayExpression, undefinedIsGlobal: boolean): string | null {
	const keys: string[] = [];

	for (const element of node.elements) {
		if (element === null || element.type === "SpreadElement") {
			return null;
		}

		const key = staticValueKey(element, undefinedIsGlobal);
		if (key === null) {
			return null;
		}

		keys.push(key);
	}

	return `[${keys.join(",")}]`;
}
