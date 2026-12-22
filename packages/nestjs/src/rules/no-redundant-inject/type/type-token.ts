import { importBinding, isTypeOnlyImport, variableInScope } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode, Variable } from "@oxlint/plugins";

/**
 * What the file shows of the token a type name gives Nest once decorator
 * metadata is emitted:
 * - `class`: the name is a value import, or a class declared in the file,
 *   so the emitted type is that value;
 * - `other`: the name is a type-only import or another declaration of the
 *   file, such as an interface beside a constant, which emits something else;
 * - `unknown`: the file does not declare the name.
 */
export type TypeToken = "class" | "other" | "unknown";

/** The token of the type `name`. Resolves the name in scope: call it while visiting. */
export function typeToken(sourceCode: SourceCode, name: ESTree.IdentifierReference): TypeToken {
	const variable = variableInScope(sourceCode.getScope(name), name.name);
	if (variable === null || variable.defs.length === 0) {
		return "unknown";
	}

	if (isValueImport(variable) || variable.defs.every((definition) => definition.type === "ClassName")) {
		return "class";
	}

	return "other";
}

function isValueImport(variable: Variable): boolean {
	const binding = importBinding(variable);

	return binding !== null && !isTypeOnlyImport(binding);
}
