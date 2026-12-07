import type { ESTree } from "@oxlint/plugins";

export function bigintLiteral(digits: string): ESTree.BigIntLiteral {
	return { bigint: digits, type: "Literal", value: BigInt(digits) } as ESTree.BigIntLiteral;
}
