import type { ESTree } from "@oxlint/plugins";

export function booleanLiteral(value: boolean): ESTree.BooleanLiteral {
	return { type: "Literal", value } as ESTree.BooleanLiteral;
}
