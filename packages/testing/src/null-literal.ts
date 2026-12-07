import type { ESTree } from "@oxlint/plugins";

/** A bare `null` `Literal` node. */
export function nullLiteral(): ESTree.NullLiteral {
	return { type: "Literal", value: null } as unknown as ESTree.NullLiteral;
}
