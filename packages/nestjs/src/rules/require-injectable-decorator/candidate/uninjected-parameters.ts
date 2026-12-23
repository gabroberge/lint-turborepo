import type { ESTree } from "@oxlint/plugins";

/**
 * The constructor parameters of a class for which Nest finds no
 * `design:paramtypes`: those of a class that has no decorator, whose
 * constructor has no decorated parameter, and that extends nothing. Empty
 * for any other class, and for a class without a constructor or without
 * parameters.
 *
 * A subclass is left out whatever it extends: Nest reads the parameter types
 * of the nearest base class that has them, which the file does not show.
 */
export function uninjectedParameters(node: ESTree.Class): ESTree.ParamPattern[] {
	if (node.decorators.length > 0 || node.superClass !== null) {
		return [];
	}

	const parameters = node.body.body.flatMap((member) => constructorParameters(member));
	if (parameters.some((parameter) => isDecorated(parameter))) {
		return [];
	}

	return parameters;
}

function constructorParameters(member: ESTree.ClassElement): ESTree.ParamPattern[] {
	if (member.type !== "MethodDefinition" || member.kind !== "constructor") {
		return [];
	}

	return member.value.params;
}

function isDecorated(parameter: ESTree.ParamPattern): boolean {
	const decorators = parameter.decorators ?? [];

	return decorators.length > 0;
}
