import type { ESTree } from "@oxlint/plugins";

import { classMemberName } from "../name/class-member-name";

/**
 * The type the instance field `name` of a class is annotated with, whether
 * the field is declared as a property or as a parameter property of the
 * constructor. `name` is written as `classMemberName` names it. `null`
 * without such a field, and for a field without an annotation.
 */
export function fieldAnnotation(node: ESTree.Class, name: string): ESTree.TSType | null {
	for (const member of node.body.body) {
		if (member.type === "PropertyDefinition" && !member.static && classMemberName(member) === name) {
			return member.typeAnnotation?.typeAnnotation ?? null;
		}

		if (member.type === "MethodDefinition" && member.kind === "constructor") {
			const property = parameterProperties(member.value).find((binding) => binding.name === name);
			if (property !== undefined) {
				return property.typeAnnotation?.typeAnnotation ?? null;
			}
		}
	}

	return null;
}

function parameterProperties(constructor: ESTree.Function): ESTree.BindingIdentifier[] {
	return constructor.params.flatMap((parameter) => {
		const property = parameterProperty(parameter);
		if (property === null) {
			return [];
		}

		return [property];
	});
}

function parameterProperty(parameter: ESTree.ParamPattern): ESTree.BindingIdentifier | null {
	if (parameter.type !== "TSParameterProperty") {
		return null;
	}

	const binding = parameter.parameter;
	if (binding.type === "AssignmentPattern" && binding.left.type === "Identifier") {
		return binding.left;
	}

	if (binding.type !== "Identifier") {
		return null;
	}

	return binding;
}
