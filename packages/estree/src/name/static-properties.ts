import type { ESTree } from "@oxlint/plugins";

import { staticKey } from "./static-key";

export interface StaticProperty {
	key: string;
	value: ESTree.Expression;
}

/**
 * The `key: value` properties of an object literal whose key is static, in
 * order. Spreads, computed keys, methods and accessors are skipped. Values
 * are returned as written: wrappers are not stripped.
 */
export function staticProperties(object: ESTree.ObjectExpression): StaticProperty[] {
	return object.properties.flatMap((property) => {
		if (property.type !== "Property" || property.computed || property.method || property.kind !== "init") {
			return [];
		}

		const key = staticKey(property.key);
		if (key === null) {
			return [];
		}

		return [{ key, value: property.value }];
	});
}
