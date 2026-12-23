import type { ESTree } from "@oxlint/plugins";

/** How a message names a constructor parameter: by its name, or as the first parameter when it is destructured. */
export function parameterText(parameter: ESTree.ParamPattern): string {
	const name = parameterName(parameter);
	if (name === null) {
		return "its first parameter";
	}

	return `\`${name}\``;
}

function parameterName(node: ESTree.BindingPattern | ESTree.ParamPattern): string | null {
	if (node.type === "TSParameterProperty") {
		return parameterName(node.parameter);
	}

	if (node.type === "AssignmentPattern") {
		return parameterName(node.left);
	}

	if (node.type === "RestElement") {
		return parameterName(node.argument);
	}

	if (node.type === "Identifier") {
		return node.name;
	}

	return null;
}
