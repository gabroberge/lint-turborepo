import type { ESTree } from "@oxlint/plugins";

/** A bare boolean `Literal` node. */
export function booleanLiteral(value: boolean): ESTree.BooleanLiteral {
	return { type: "Literal", value } as unknown as ESTree.BooleanLiteral;
}
