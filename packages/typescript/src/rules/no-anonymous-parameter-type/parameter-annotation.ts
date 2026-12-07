import type { ESTree } from "@oxlint/plugins";

/**
 * The type annotation of a parameter, written on the parameter itself, on the
 * left of a default value, or on a constructor parameter property.
 */
export function parameterAnnotation(
	parameter: ESTree.BindingPattern | ESTree.ParamPattern
): ESTree.TSTypeAnnotation | null | undefined {
	if (parameter.type === "TSParameterProperty") {
		return parameterAnnotation(parameter.parameter);
	}

	if (parameter.type === "AssignmentPattern") {
		return parameterAnnotation(parameter.left);
	}

	return parameter.typeAnnotation;
}
