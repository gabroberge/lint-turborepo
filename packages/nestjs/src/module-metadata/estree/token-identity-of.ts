import { constantString, importedValue, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import type { TokenIdentity } from "../model/token-identity";
import { declaredToken } from "./declared-token";

/**
 * The identity of the token `expression` is written as: a constant string, a
 * value import (`X`, or `ns.X` on a namespace import), or a name bound to a
 * class or a `Symbol(…)` constant of the file. Anything else is `unknown`: a
 * default import, a member of an object or an enum, a call, a parameter.
 *
 * Resolves names in scope: call it while visiting.
 */
export function tokenIdentityOf(sourceCode: SourceCode, expression: ESTree.Expression): TokenIdentity {
	const node = unwrapExpression(expression);
	const value = constantString(sourceCode, node);
	if (value !== null) {
		return { kind: "string", value };
	}

	const imported = importedValue(sourceCode, node);
	if (imported !== null) {
		return { kind: "import", name: imported.name, source: imported.source };
	}

	if (node.type === "Identifier") {
		return declaredToken(sourceCode, node);
	}

	return { kind: "unknown" };
}
