import type { ESTree } from "@oxlint/plugins";

/** A bare class `MethodDefinition` node without its function: a plain instance method unless `overrides` says otherwise. */
export function methodDefinition(
	key: ESTree.PropertyKey,
	overrides: Partial<ESTree.MethodDefinition> = {}
): ESTree.MethodDefinition {
	return {
		computed: false,
		decorators: [],
		key,
		kind: "method",
		override: false,
		static: false,
		type: "MethodDefinition",
		...overrides
	} as unknown as ESTree.MethodDefinition;
}
