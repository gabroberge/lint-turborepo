import type { ESTree } from "@oxlint/plugins";

/**
 * The decorator function a decorator expression names: the callee of
 * `@Controller()`, or the expression itself for `@Controller`. Wrappers are
 * not stripped; unwrap the expression first when they matter.
 */
export function decoratorTarget(expression: ESTree.Expression): ESTree.Expression {
	if (expression.type === "CallExpression") {
		return expression.callee;
	}

	return expression;
}
