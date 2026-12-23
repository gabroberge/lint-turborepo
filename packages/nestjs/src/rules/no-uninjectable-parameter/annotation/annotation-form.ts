import type { ESTree } from "@oxlint/plugins";

/**
 * What the form of an annotation says of the metadata TypeScript emits for it:
 * - `missing`: no annotation, which emits `Object`;
 * - `not-class`: a form that never emits a class, such as a primitive, an
 *   array, a function type or a union;
 * - `reference`: a type reference, which emits the class when its name is
 *   declared as one. It is `nullable` when written in a union with `null` or
 *   `undefined` only.
 */
export type AnnotationForm =
	| { kind: "missing" }
	| { kind: "not-class"; type: ESTree.TSType }
	| { kind: "reference"; nullable: boolean; reference: ESTree.TSTypeReference; type: ESTree.TSType };

/** The form of the annotation `type` of an injection site, parentheses ignored. */
export function annotationForm(type: ESTree.TSType | null): AnnotationForm {
	if (type === null) {
		return { kind: "missing" };
	}

	const written = withoutParentheses(type);
	if (written.type === "TSTypeReference") {
		return { kind: "reference", nullable: false, reference: written, type };
	}

	const reference = nullableReference(written);
	if (reference === null) {
		return { kind: "not-class", type };
	}

	return { kind: "reference", nullable: true, reference, type };
}

function isNullish(type: ESTree.TSType): boolean {
	return type.type === "TSNullKeyword" || type.type === "TSUndefinedKeyword";
}

function nullableReference(type: ESTree.TSType): ESTree.TSTypeReference | null {
	if (type.type !== "TSUnionType") {
		return null;
	}

	const constituents = type.types.map((constituent) => withoutParentheses(constituent));
	const [only, ...others] = constituents.filter((constituent) => !isNullish(constituent));
	if (only?.type !== "TSTypeReference" || others.length > 0) {
		return null;
	}

	return only;
}

function withoutParentheses(type: ESTree.TSType): ESTree.TSType {
	let current = type;
	while (current.type === "TSParenthesizedType") {
		current = current.typeAnnotation;
	}

	return current;
}
