import type { TypeScript } from "@gabroberge/typescript-ast";
import { hasModifier, unwrapExpression } from "@gabroberge/typescript-ast";
import type { SourceFile } from "typescript";

import { locateClass } from "./locate-class";
import type { Located } from "./located";

export function exportedDefault(ts: TypeScript, source: SourceFile, visited: Set<string>): Located | null {
	for (const statement of source.statements) {
		if (ts.isClassDeclaration(statement) && hasModifier(ts, statement, ts.SyntaxKind.DefaultKeyword)) {
			return { displayName: statement.name?.text ?? "default", node: statement, source };
		}

		if (!ts.isExportAssignment(statement) || statement.isExportEquals === true) {
			continue;
		}

		const expression = unwrapExpression(ts, statement.expression);
		if (ts.isIdentifier(expression)) {
			return locateClass(ts, source, expression.text, visited);
		}

		if (ts.isClassExpression(expression)) {
			return { displayName: expression.name?.text ?? "default", node: expression, source };
		}

		return null;
	}

	return null;
}
