import { hasModifier } from "@gabroberge/typescript-ast";
import type ts from "typescript";

import { isSignalWrite } from "../../../signals";
import { typescript } from "../../../workspace";

/**
 * The first signal write that runs when the getter or the method is called,
 * written as `reads.update(…)`, or `null` when there is none. Only a write
 * directly in the body counts: a nested function, such as the callback of
 * `effect`, `untracked` or `subscribe`, runs later or on purpose, and what
 * follows an `await` runs after rendering. An async method is not judged.
 */
export function bodyWrite(
	checker: ts.TypeChecker,
	declaration: ts.GetAccessorDeclaration | ts.MethodDeclaration
): string | null {
	const ts = typescript();
	if (declaration.body === undefined || hasModifier(ts, declaration, ts.SyntaxKind.AsyncKeyword)) {
		return null;
	}

	return writeIn(checker, declaration.body);
}

function writeIn(checker: ts.TypeChecker, node: ts.Node): string | null {
	const ts = typescript();
	if (ts.isFunctionLike(node) || ts.isClassLike(node)) {
		return null;
	}

	if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
		const callee = node.expression;
		const method = checker.getSymbolAtLocation(callee.name);

		if (method !== undefined && isSignalWrite(checker, method, checker.getTypeAtLocation(callee.expression))) {
			return `${callee.expression.getText().replace(/^this\./, "")}.${callee.name.text}(…)`;
		}
	}

	return ts.forEachChild(node, (child) => writeIn(checker, child) ?? undefined) ?? null;
}
