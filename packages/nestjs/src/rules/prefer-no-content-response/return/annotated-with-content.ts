import { isGlobalReference } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

/** The forms whose values are never `undefined` and never thenable, or that accept any value. */
const CONTENT_FORMS: ReadonlySet<string> = new Set([
	"TSAnyKeyword",
	"TSArrayType",
	"TSBigIntKeyword",
	"TSBooleanKeyword",
	"TSConstructorType",
	"TSFunctionType",
	"TSLiteralType",
	"TSNullKeyword",
	"TSNumberKeyword",
	"TSObjectKeyword",
	"TSStringKeyword",
	"TSSymbolKeyword",
	"TSTemplateLiteralType",
	"TSTupleType",
	"TSUnknownKeyword"
]);

/**
 * Whether the return type a function is written with shows, without a type
 * checker, that the function does not merely return nothing: once awaited,
 * the type holds a value, accepts any, or is `never`. So it is for a keyword
 * such as `string` or `null`, a literal, an array, a tuple or a function
 * type, a union with one of them, and the global `Promise` of one of them.
 *
 * `false` settles nothing: a missing annotation, `void`, `undefined`, and
 * every type reference, which may be an alias of anything, are left to the
 * checker. So is an object literal type, which may be thenable.
 *
 * Resolves names in scope: call it while visiting.
 */
export function annotatedWithContent(sourceCode: SourceCode, annotation: ESTree.TSType | null): boolean {
	if (annotation === null) {
		return false;
	}

	const awaited = promisedType(sourceCode, annotation) ?? withoutParentheses(annotation);

	return awaited.type === "TSNeverKeyword" || holdsContent(sourceCode, awaited);
}

function holdsContent(sourceCode: SourceCode, annotation: ESTree.TSType): boolean {
	const type = withoutParentheses(annotation);
	if (CONTENT_FORMS.has(type.type)) {
		return true;
	}

	if (type.type === "TSUnionType") {
		return type.types.some((constituent) => holdsContent(sourceCode, constituent));
	}

	const promised = promisedType(sourceCode, type);

	return promised !== null && holdsContent(sourceCode, promised);
}

/** The `X` of `Promise<X>`, when `Promise` is the global one. */
function promisedType(sourceCode: SourceCode, annotation: ESTree.TSType): ESTree.TSType | null {
	const type = withoutParentheses(annotation);
	if (type.type !== "TSTypeReference" || type.typeName.type !== "Identifier" || type.typeName.name !== "Promise") {
		return null;
	}

	const [promised, ...others] = type.typeArguments?.params ?? [];
	if (promised === undefined || others.length > 0 || !isGlobalReference(sourceCode, type.typeName)) {
		return null;
	}

	return withoutParentheses(promised);
}

function withoutParentheses(type: ESTree.TSType): ESTree.TSType {
	let current = type;
	while (current.type === "TSParenthesizedType") {
		current = current.typeAnnotation;
	}

	return current;
}
