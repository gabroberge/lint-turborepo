import type { ESTree } from "@oxlint/plugins";

export interface MethodCallFlags {
	computed?: boolean;
	optional?: boolean;
}

export function methodCall(
	object: ESTree.Expression,
	property: string,
	flags: MethodCallFlags = {}
): ESTree.CallExpression {
	return {
		arguments: [],
		callee: {
			computed: flags.computed ?? false,
			object,
			optional: flags.optional ?? false,
			property: { name: property, type: "Identifier" },
			type: "MemberExpression"
		},
		optional: false,
		type: "CallExpression"
	} as unknown as ESTree.CallExpression;
}
