import type { ESTree } from "@oxlint/plugins";

import { memberProperty } from "./member-property";

export function member(object: ESTree.Expression, property: string, computed = false): ESTree.MemberExpression {
	return {
		computed,
		object,
		optional: false,
		property: memberProperty(property, computed),
		type: "MemberExpression"
	} as unknown as ESTree.MemberExpression;
}
