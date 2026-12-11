import type { ESTree } from "@oxlint/plugins";

/**
 * An argument read as an expression: `null` when it is missing, such as
 * `call.arguments[1]` past the end, or spread, whose values are unknown.
 */
export function expressionArgument(
	argument: ESTree.CallExpression["arguments"][number] | undefined
): ESTree.Expression | null {
	if (argument === undefined || argument.type === "SpreadElement") {
		return null;
	}

	return argument;
}
