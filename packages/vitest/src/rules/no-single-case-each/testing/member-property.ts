import { identifier } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";

/** The property of a member expression: a string literal when computed, a name otherwise. */
export function memberProperty(property: string, computed: boolean): ESTree.Expression {
	if (computed) {
		return { type: "Literal", value: property } as unknown as ESTree.StringLiteral;
	}

	return identifier(property);
}
