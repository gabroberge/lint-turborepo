import { decoratorTarget, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { isNamedDecorator } from "./is-named-decorator";
import { isNamespaceDecorator } from "./is-namespace-decorator";

export function isManagedDecorator(decorator: ESTree.Decorator, sourceCode: SourceCode): boolean {
	const target = unwrapExpression(decoratorTarget(unwrapExpression(decorator.expression)));

	if (target.type === "Identifier") {
		return isNamedDecorator(sourceCode, target);
	}

	if (target.type === "MemberExpression") {
		return isNamespaceDecorator(sourceCode, target);
	}

	return false;
}
