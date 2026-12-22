import type { ESTree } from "@oxlint/plugins";

/**
 * The arguments a decorator expression passes: those of `@Controller("users")`,
 * and none for `@Controller`. Wrappers are not stripped; unwrap the expression
 * first when they matter.
 */
export function decoratorArguments(expression: ESTree.Expression): ESTree.Argument[] {
	if (expression.type === "CallExpression") {
		return expression.arguments;
	}

	return [];
}
