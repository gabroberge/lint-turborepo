import type { ESTree } from "@oxlint/plugins";

/** A bare class field `PropertyDefinition` node: public, mutable, instance, untyped and without a value unless `overrides` says otherwise. */
export function propertyDefinition(
	key: ESTree.PropertyKey,
	overrides: Partial<ESTree.PropertyDefinition> = {}
): ESTree.PropertyDefinition {
	return {
		accessibility: null,
		computed: false,
		declare: false,
		decorators: [],
		definite: false,
		key,
		optional: false,
		override: false,
		readonly: false,
		static: false,
		type: "PropertyDefinition",
		typeAnnotation: null,
		value: null,
		...overrides
	} as unknown as ESTree.PropertyDefinition;
}
