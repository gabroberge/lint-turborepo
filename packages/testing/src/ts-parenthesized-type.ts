import type { ESTree } from "@oxlint/plugins";

/** A bare `TSParenthesizedType` node, `(type)`. */
export function tsParenthesizedType(typeAnnotation: ESTree.TSType): ESTree.TSParenthesizedType {
	return { type: "TSParenthesizedType", typeAnnotation } as unknown as ESTree.TSParenthesizedType;
}
