import type { ESTree } from "@oxlint/plugins";

import { identifier } from "./identifier";

export function member(object: ESTree.Expression, property: string, computed = false): ESTree.MemberExpression {
	let propertyNode: ESTree.Expression = identifier(property);
	if (computed) {
		propertyNode = { type: "Literal", value: property } as ESTree.StringLiteral;
	}

	return {
		computed,
		object,
		optional: false,
		property: propertyNode,
		type: "MemberExpression"
	} as unknown as ESTree.MemberExpression;
}
