import type { ESTree } from "@oxlint/plugins";

/** A bare, non-optional `MemberExpression` node: `object.property`, or `object[property]` when `computed`. */
export function memberExpression(
	object: ESTree.Expression,
	property: ESTree.Expression | ESTree.IdentifierName,
	computed = false
): ESTree.MemberExpression {
	return {
		computed,
		object,
		optional: false,
		property,
		type: "MemberExpression"
	} as unknown as ESTree.MemberExpression;
}
