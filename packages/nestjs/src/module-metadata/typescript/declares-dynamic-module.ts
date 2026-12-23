import type { TypeScript } from "@gabroberge/typescript-ast";
import type { FunctionLikeDeclaration, TypeNode } from "typescript";

/**
 * Whether a function of a TypeScript program is annotated as returning
 * `DynamicModule` or `Promise<DynamicModule>`, by the name of the type: the
 * counterpart of `returnsDynamicModule`.
 */
export function declaresDynamicModule(ts: TypeScript, method: FunctionLikeDeclaration): boolean {
	const annotation = method.type;
	if (annotation === undefined || !ts.isTypeReferenceNode(annotation)) {
		return false;
	}

	if (referenceName(ts, annotation) === "DynamicModule") {
		return true;
	}

	const [promised] = annotation.typeArguments ?? [];

	return referenceName(ts, annotation) === "Promise" && referenceName(ts, promised) === "DynamicModule";
}

function referenceName(ts: TypeScript, type: TypeNode | undefined): string | null {
	if (type === undefined || !ts.isTypeReferenceNode(type) || !ts.isIdentifier(type.typeName)) {
		return null;
	}

	return type.typeName.text;
}
