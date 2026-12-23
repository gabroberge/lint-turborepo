import type { TypeScript } from "@gabroberge/typescript-ast";
import { unwrapExpression } from "@gabroberge/typescript-ast";
import type { SourceFile, Statement } from "typescript";

import type { Located } from "./located";

/**
 * The class a top-level statement binds to `name`: a class declaration or a
 * `const` class expression. `"unresolved"` when the statement binds `name` to
 * anything else, including a `let` or `var` binding that can be reassigned,
 * and `null` when it does not bind `name`.
 */
export function boundClass(
	ts: TypeScript,
	statement: Statement,
	name: string,
	source: SourceFile
): Located | "unresolved" | null {
	if (ts.isClassDeclaration(statement)) {
		if (statement.name?.text !== name) {
			return null;
		}

		return { displayName: name, node: statement, source };
	}

	if (!ts.isVariableStatement(statement)) {
		return null;
	}

	for (const declaration of statement.declarationList.declarations) {
		if (!ts.isIdentifier(declaration.name) || declaration.name.text !== name) {
			continue;
		}

		if (
			(ts.getCombinedNodeFlags(statement.declarationList) & ts.NodeFlags.Const) === 0 ||
			!declaration.initializer
		) {
			return "unresolved";
		}

		const expression = unwrapExpression(ts, declaration.initializer);
		if (!ts.isClassExpression(expression)) {
			return "unresolved";
		}

		return { displayName: expression.name?.text ?? name, node: expression, source };
	}

	return null;
}
