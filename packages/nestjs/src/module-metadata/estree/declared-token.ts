import { constantInitializer, startOf, variableInScope } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import type { TokenIdentity } from "../model/token-identity";
import { isSymbolCall } from "./is-symbol-call";

/**
 * The identity of a name bound to a declaration of the file: a class
 * declaration, or a `const` initialized with `Symbol(…)` before the name is
 * read. Any other binding is `unknown`, since two such names may hold the
 * same value: another `const`, `let`, a parameter, a function.
 */
export function declaredToken(sourceCode: SourceCode, identifier: ESTree.IdentifierReference): TokenIdentity {
	const variable = variableInScope(sourceCode.getScope(identifier), identifier.name);
	if (variable?.defs.length !== 1) {
		return { kind: "unknown" };
	}

	const [definition] = variable.defs;
	if (definition === undefined || !declaresToken(sourceCode, identifier, definition.type)) {
		return { kind: "unknown" };
	}

	return { kind: "declaration", name: identifier.name, start: startOf(definition.name) };
}

function declaresToken(
	sourceCode: SourceCode,
	identifier: ESTree.IdentifierReference,
	definitionType: string
): boolean {
	if (definitionType === "ClassName") {
		return true;
	}

	const initializer = constantInitializer(sourceCode, identifier);

	return initializer !== null && isSymbolCall(sourceCode, initializer);
}
