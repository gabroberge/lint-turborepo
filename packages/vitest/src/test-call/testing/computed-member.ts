import type { ESTree } from "@oxlint/plugins";

/** `object["property"]`. */
export function computedMember(object: ESTree.Expression, property: string): ESTree.MemberExpression {
	return {
		computed: true,
		object,
		optional: false,
		property: { type: "Literal", value: property },
		type: "MemberExpression"
	} as unknown as ESTree.MemberExpression;
}
