import type { ImportBinding } from "@gabroberge/oxlint-estree";
import { importBinding, variableInScope } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

/**
 * The value import `identifier` refers to where it is written, or `null`
 * when a closer declaration shadows the import or the import is type-only.
 */
export function valueImportOf(sourceCode: SourceCode, identifier: ESTree.IdentifierReference): ImportBinding | null {
	const variable = variableInScope(sourceCode.getScope(identifier), identifier.name);
	if (variable === null) {
		return null;
	}

	const binding = importBinding(variable);
	if (binding === null || binding.declaration.importKind === "type") {
		return null;
	}

	return binding;
}
