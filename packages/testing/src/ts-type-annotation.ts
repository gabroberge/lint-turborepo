import type { ESTree } from "@oxlint/plugins";

/** A bare `TSTypeAnnotation` node, the `: type` of a binding or field. */
export function tsTypeAnnotation(typeAnnotation: ESTree.TSType): ESTree.TSTypeAnnotation {
	return { type: "TSTypeAnnotation", typeAnnotation } as unknown as ESTree.TSTypeAnnotation;
}
