import {
	decoratorTarget,
	expressionArgument,
	namespacedIdentifierName,
	unwrapExpression
} from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/** The metadata object of a `@Component({ … })` decorator, or `null` for any other decorator. */
export function componentMetadata(decorator: ESTree.Decorator): ESTree.ObjectExpression | null {
	const expression = unwrapExpression(decorator.expression);
	if (expression.type !== "CallExpression") {
		return null;
	}

	if (namespacedIdentifierName(unwrapExpression(decoratorTarget(expression))) !== "Component") {
		return null;
	}

	const argument = expressionArgument(expression.arguments[0]);
	if (argument === null) {
		return null;
	}

	const metadata = unwrapExpression(argument);
	if (metadata.type !== "ObjectExpression") {
		return null;
	}

	return metadata;
}
