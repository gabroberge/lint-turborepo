import { identifier } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";

export function testCallWithArgument(argument: object): ESTree.CallExpression {
	return {
		arguments: [{ type: "Literal", value: "title" }, argument],
		callee: identifier("it"),
		optional: false,
		type: "CallExpression"
	} as unknown as ESTree.CallExpression;
}
