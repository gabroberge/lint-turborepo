import type { ESTree, SourceCode } from "@oxlint/plugins";

import { nonComputedMemberName } from "../name/non-computed-member-name";
import type { ImportedValue } from "./named-import-value";
import { namedImportValue } from "./named-import-value";
import { namespaceImportValue } from "./namespace-import-value";
import { referencedImport } from "./referenced-import";

/**
 * The module and exported name `expression` reads through a value import:
 * `X` bound to a named import, aliased or not, or `ns.X` where `ns` is bound
 * to a namespace import. `null` for any other expression, a default import, a
 * type-only import, or a name a closer declaration shadows. Wrappers are not
 * stripped; unwrap the expression first when they matter.
 */
export function importedValue(sourceCode: SourceCode, expression: ESTree.Expression): ImportedValue | null {
	if (expression.type === "Identifier") {
		return namedImportValue(referencedImport(sourceCode, expression));
	}

	if (expression.type === "MemberExpression" && expression.object.type === "Identifier") {
		return namespaceImportValue(referencedImport(sourceCode, expression.object), nonComputedMemberName(expression));
	}

	return null;
}
