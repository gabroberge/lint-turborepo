import { isDeclaredInPackage } from "@gabroberge/typescript-ast";
import type ts from "typescript";

import { angularCompiler } from "./angular-compiler";

const VIEW_QUERIES = new Set(["viewChild", "viewChildren"]);

/**
 * Whether a field of the class named `member` is initialized with the
 * `viewChild()`, `viewChild.required()` or `viewChildren()` of
 * `@angular/core`. Angular's directive metadata keeps no view query.
 */
export function isViewQuery(checker: ts.TypeChecker, directive: ts.ClassDeclaration, member: string): boolean {
	const { ts } = angularCompiler();

	return directive.members.some((element) => {
		if (!ts.isPropertyDeclaration(element) || element.name.getText() !== member) {
			return false;
		}

		const { initializer } = element;
		if (initializer === undefined || !ts.isCallExpression(initializer)) {
			return false;
		}

		return isViewQueryFunction(checker, initializer.expression);
	});
}

/** Whether the callee is `viewChild`, `viewChild.required` or `viewChildren` of `@angular/core`, under any import name. */
function isViewQueryFunction(checker: ts.TypeChecker, callee: ts.Expression): boolean {
	const { ts } = angularCompiler();
	let target = callee;

	if (ts.isPropertyAccessExpression(target) && target.name.text === "required") {
		target = target.expression;
	}

	let symbol = checker.getSymbolAtLocation(target);
	if (symbol !== undefined && (symbol.flags & ts.SymbolFlags.Alias) !== 0) {
		symbol = checker.getAliasedSymbol(symbol);
	}

	const declaration = symbol?.declarations?.[0];
	if (symbol === undefined || declaration === undefined) {
		return false;
	}

	return VIEW_QUERIES.has(symbol.name) && isDeclaredInPackage(declaration, "@angular/core");
}
