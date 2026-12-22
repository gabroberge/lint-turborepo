import type { ESTree, SourceCode } from "@oxlint/plugins";

import { variableInScope } from "../scope/variable-in-scope";
import type { ImportBinding } from "./import-binding";
import { importBinding } from "./import-binding";

/**
 * The import `identifier` refers to where it is written, or `null` when the
 * name is not declared by an import or a closer declaration shadows the import.
 */
export function referencedImport(sourceCode: SourceCode, identifier: ESTree.IdentifierReference): ImportBinding | null {
	const variable = variableInScope(sourceCode.getScope(identifier), identifier.name);
	if (variable === null) {
		return null;
	}

	return importBinding(variable);
}
