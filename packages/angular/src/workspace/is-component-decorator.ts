import { decoratorTarget, namespacedIdentifierName, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/** Whether the decorator is a call of `Component`, such as `@Component({ … })`. It is recognized by name. */
export function isComponentDecorator(decorator: ESTree.Decorator): boolean {
	const expression = unwrapExpression(decorator.expression);
	if (expression.type !== "CallExpression") {
		return false;
	}

	return namespacedIdentifierName(unwrapExpression(decoratorTarget(expression))) === "Component";
}
