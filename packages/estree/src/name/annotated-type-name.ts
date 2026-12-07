import type { ESTree } from "@oxlint/plugins";

import { typeReferenceName } from "./type-reference-name";

interface Annotated {
	readonly typeAnnotation?: ESTree.TSTypeAnnotation | null;
}

/**
 * The name of the type a binding or field is annotated with, `Foo` in
 * `value: Foo`, through parentheses. `null` without an annotation, or when
 * the annotation is not a reference to a plain identifier.
 */
export function annotatedTypeName(node: Annotated): string | null {
	const annotation = node.typeAnnotation;
	if (annotation == null) {
		return null;
	}

	return typeReferenceName(annotation.typeAnnotation);
}
