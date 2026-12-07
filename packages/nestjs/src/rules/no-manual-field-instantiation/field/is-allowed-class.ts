import { namespacedIdentifierName } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

export function isAllowedClass(expression: ESTree.NewExpression, allowedClasses: ReadonlySet<string>): boolean {
	const name = namespacedIdentifierName(expression.callee);
	if (name === null) {
		return false;
	}

	return allowedClasses.has(name);
}
