import type { ESTree } from "@oxlint/plugins";

import type { InjectionSite } from "./injection-site";

type Declared = ESTree.FormalParameter | ESTree.FormalParameterRest;

/**
 * The injection site of a constructor parameter: its own decorators, and the
 * type of the binding, under a parameter property's modifiers or beside a
 * default value.
 */
export function parameterSite(parameter: ESTree.ParamPattern): InjectionSite {
	return {
		decorators: parameter.decorators ?? [],
		node: parameter,
		target: "parameter",
		type: annotation(declaredParameter(parameter))?.typeAnnotation ?? null
	};
}

function annotation(declared: Declared): ESTree.TSTypeAnnotation | null {
	if (declared.type === "AssignmentPattern") {
		return declared.left.typeAnnotation ?? null;
	}

	return declared.typeAnnotation ?? null;
}

function declaredParameter(parameter: ESTree.ParamPattern): Declared {
	if (parameter.type === "TSParameterProperty") {
		return parameter.parameter;
	}

	return parameter;
}
