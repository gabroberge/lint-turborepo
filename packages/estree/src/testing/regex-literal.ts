import type { ESTree } from "@oxlint/plugins";

export function regexLiteral(pattern: string, flags = ""): ESTree.RegExpLiteral {
	return { regex: { flags, pattern }, type: "Literal", value: new RegExp(pattern, flags) } as ESTree.RegExpLiteral;
}
