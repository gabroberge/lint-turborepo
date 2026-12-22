import { typeReferenceName } from "@gabroberge/oxlint-estree";
import type { FunctionNode } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/** Whether a function is annotated as returning `DynamicModule` or `Promise<DynamicModule>`, by the name of the type. */
export function returnsDynamicModule(method: FunctionNode): boolean {
	const annotation = method.returnType?.typeAnnotation;
	if (annotation?.type !== "TSTypeReference") {
		return false;
	}

	if (isDynamicModule(annotation)) {
		return true;
	}

	const [promised] = annotation.typeArguments?.params ?? [];

	return typeReferenceName(annotation) === "Promise" && promised !== undefined && isDynamicModule(promised);
}

function isDynamicModule(type: ESTree.TSType): boolean {
	return typeReferenceName(type) === "DynamicModule";
}
