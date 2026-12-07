import type { ESTree } from "@oxlint/plugins";

/** A bare regular expression `Literal` node. */
export function regExpLiteral(pattern: string, flags = ""): ESTree.RegExpLiteral {
	return {
		regex: { flags, pattern },
		type: "Literal",
		value: new RegExp(pattern, flags)
	} as unknown as ESTree.RegExpLiteral;
}
