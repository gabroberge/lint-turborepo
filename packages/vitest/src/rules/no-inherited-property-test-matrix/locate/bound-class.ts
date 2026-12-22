import { unwrapExpression } from "@gabroberge/typescript-ast";
import type { SourceFile, Statement } from "typescript";
import ts, {
	getCombinedNodeFlags,
	isClassDeclaration,
	isClassExpression,
	isIdentifier,
	isVariableStatement,
	NodeFlags
} from "typescript";

import type { Located } from "./located";

/**
 * The class a top-level statement binds to `name`: a class declaration or a
 * `const` class expression. `"unresolved"` when the statement binds `name` to
 * anything else, including a `let` or `var` binding that can be reassigned,
 * and `null` when it does not bind `name`.
 */
export function boundClass(statement: Statement, name: string, source: SourceFile): Located | "unresolved" | null {
	if (isClassDeclaration(statement)) {
		if (statement.name?.text !== name) {
			return null;
		}

		return { displayName: name, node: statement, source };
	}

	if (!isVariableStatement(statement)) {
		return null;
	}

	for (const declaration of statement.declarationList.declarations) {
		if (!isIdentifier(declaration.name) || declaration.name.text !== name) {
			continue;
		}

		if ((getCombinedNodeFlags(statement.declarationList) & NodeFlags.Const) === 0 || !declaration.initializer) {
			return "unresolved";
		}

		const expression = unwrapExpression(ts, declaration.initializer);
		if (!isClassExpression(expression)) {
			return "unresolved";
		}

		return { displayName: expression.name?.text ?? name, node: expression, source };
	}

	return null;
}
