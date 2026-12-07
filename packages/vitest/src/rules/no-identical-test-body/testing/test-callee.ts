import { identifier, memberExpression } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";

export function testCallee(name: "it" | "test", modifier?: string): ESTree.Expression {
	if (modifier === undefined) {
		return identifier(name);
	}

	return memberExpression(identifier(name), identifier(modifier));
}
