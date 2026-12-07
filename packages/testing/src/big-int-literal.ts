import type { ESTree } from "@oxlint/plugins";

/** A bare bigint `Literal` node; `digits` is the written text without the `n` suffix. */
export function bigIntLiteral(digits: string): ESTree.BigIntLiteral {
	return { bigint: digits, type: "Literal", value: BigInt(digits) } as unknown as ESTree.BigIntLiteral;
}
