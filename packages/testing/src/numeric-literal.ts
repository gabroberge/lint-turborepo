import type { ESTree } from "@oxlint/plugins";

/** A bare number `Literal` node. */
export function numericLiteral(value: number): ESTree.NumericLiteral {
	return { type: "Literal", value } as unknown as ESTree.NumericLiteral;
}
