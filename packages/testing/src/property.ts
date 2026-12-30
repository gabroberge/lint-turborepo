import type { ESTree } from "@oxlint/plugins";

/** A bare plain `key: value` `Property` node; `overrides` makes it computed, a method, or an accessor. */
export function property(
	key: ESTree.PropertyKey,
	value: ESTree.Expression,
	overrides: Partial<ESTree.ObjectMethodProperty | ESTree.ObjectProperty> = {}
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
