import type { ESTree, SourceCode } from "@oxlint/plugins";

import { MANAGED_CLASS_DECORATORS } from "./managed-class-decorators";
import { valueImportOf } from "./value-import-of";

/** `@nest.Injectable()`, where `nest` is bound to a namespace import of the module exporting `Injectable`. */
export function isNamespaceDecorator(sourceCode: SourceCode, expression: ESTree.MemberExpression): boolean {
	if (expression.computed || expression.object.type !== "Identifier" || expression.property.type !== "Identifier") {
		return false;
	}

	const binding = valueImportOf(sourceCode, expression.object);
	if (binding?.specifier.type !== "ImportNamespaceSpecifier") {
		return false;
	}

	return MANAGED_CLASS_DECORATORS.get(binding.declaration.source.value)?.has(expression.property.name) === true;
}
