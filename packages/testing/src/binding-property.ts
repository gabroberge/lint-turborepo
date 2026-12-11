import type { ESTree } from "@oxlint/plugins";

/** A bare `Property` node of an object pattern, binding `key` to `value`. */
export function bindingProperty(key: ESTree.PropertyKey, value: ESTree.BindingPattern): ESTree.BindingProperty {
	return {
		computed: false,
		key,
		kind: "init",
		method: false,
		shorthand: false,
		type: "Property",
		value
	} as unknown as ESTree.BindingProperty;
}
