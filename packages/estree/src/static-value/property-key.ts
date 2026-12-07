import type { ESTree } from "@oxlint/plugins";

import { staticKey } from "../name/static-key";
import { staticValueKey } from "./static-value-key";

/**
 * A plain `key: value` (or shorthand) property with an identifier or string
 * key. Spreads, computed keys, numeric keys, methods, and accessors are not
 * comparable.
 */
export function propertyKey(property: ESTree.ObjectPropertyKind, undefinedIsGlobal: boolean): string | null {
	if (property.type === "SpreadElement" || property.computed || property.method || property.kind !== "init") {
		return null;
	}

	const name = staticKey(property.key);
	if (name === null) {
		return null;
	}

	const value = staticValueKey(property.value, undefinedIsGlobal);
	if (value === null) {
		return null;
	}

	return `${JSON.stringify(name)}:${value}`;
}
