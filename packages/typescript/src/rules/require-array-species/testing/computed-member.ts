import { identifier } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";

export function computedMember(object: string, property: string): ESTree.MemberExpression {
	return {
		computed: true,
		object: identifier(object),
		optional: false,
		property: identifier(property),
		type: "MemberExpression"
	} as unknown as ESTree.MemberExpression;
}
