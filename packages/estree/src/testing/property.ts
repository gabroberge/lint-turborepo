import type { ESTree } from "@oxlint/plugins";

/** A plain `key: value` property; `overrides` turns it into a computed, method, or accessor property. */
export function property(
	key: ESTree.PropertyKey,
	value: ESTree.Expression,
	overrides: Partial<ESTree.ObjectProperty> = {}
): ESTree.ObjectProperty {
	return {
		computed: false,
		key,
		kind: "init",
		method: false,
		shorthand: false,
		type: "Property",
		value,
		...overrides
	} as unknown as ESTree.ObjectProperty;
}
