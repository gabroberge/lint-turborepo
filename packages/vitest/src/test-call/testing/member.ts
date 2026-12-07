import type { ESTree } from "@oxlint/plugins";

export function member(object: ESTree.Expression, property: string): ESTree.MemberExpression {
	return {
		computed: false,
		object,
		optional: false,
		property: { name: property, type: "Identifier" },
		type: "MemberExpression"
	} as unknown as ESTree.MemberExpression;
}
