import { identifier } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";

export function expectCall(): ESTree.CallExpression {
	return {
		arguments: [],
		callee: identifier("expect"),
		optional: false,
		type: "CallExpression"
	} as unknown as ESTree.CallExpression;
}
