import {
	decoratorRemovalRange,
	decoratorTarget,
	importBinding,
	importSpecifierRemovalRange,
	unwrapExpression,
	variableInScope
} from "@gabroberge/oxlint-estree";
import type { ESTree, Fix, Fixer, SourceCode } from "@oxlint/plugins";

/**
 * Remove a decorator and, when the decorator was the only use of the named
 * import that binds its name, that import. A namespace import stays.
 */
export function removeInject(fixer: Fixer, sourceCode: SourceCode, decorator: ESTree.Decorator): Fix[] {
	const removal = fixer.removeRange(decoratorRemovalRange(sourceCode.text, decorator));

	const name = unwrapExpression(decoratorTarget(unwrapExpression(decorator.expression)));
	if (name.type !== "Identifier") {
		return [removal];
	}

	const variable = variableInScope(sourceCode.getScope(name), name.name);
	if (variable?.references.length !== 1) {
		return [removal];
	}

	const binding = importBinding(variable);
	if (binding === null) {
		return [removal];
	}

	const { declaration, specifier } = binding;
	if (specifier.type !== "ImportSpecifier") {
		return [removal];
	}

	return [fixer.removeRange(importSpecifierRemovalRange(sourceCode, declaration, specifier)), removal];
}
