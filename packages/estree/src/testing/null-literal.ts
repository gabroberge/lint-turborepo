import type { ESTree } from "@oxlint/plugins";

export function nullLiteral(): ESTree.NullLiteral {
	return { type: "Literal", value: null } as ESTree.NullLiteral;
}
