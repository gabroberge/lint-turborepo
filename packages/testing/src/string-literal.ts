import type { ESTree } from "@oxlint/plugins";

/** A bare string `Literal` node. */
export function stringLiteral(value: string): ESTree.StringLiteral {
	return { type: "Literal", value } as unknown as ESTree.StringLiteral;
}
