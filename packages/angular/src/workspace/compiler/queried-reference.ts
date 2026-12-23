import type ts from "typescript";

import { angularCompiler } from "./angular-compiler";
import { viewQueryFunction } from "./view-query-function";

/**
 * The name of the template reference that a field of the class named
 * `member` queries: the string its `viewChild()` or `viewChild.required()`
 * of `@angular/core` is given as its only argument, as written. `null` for
 * any other member, and for a query with options, whose `read` may make it
 * another value than the reference's.
 */
export function queriedReference(
	checker: ts.TypeChecker,
	directive: ts.ClassDeclaration,
	member: string
): string | null {
	const { ts } = angularCompiler();

	const field = directive.members.find(
		(element): element is ts.PropertyDeclaration =>
			ts.isPropertyDeclaration(element) && element.name.getText() === member
	);

	const query = field?.initializer;
	if (query === undefined || !ts.isCallExpression(query)) {
		return null;
	}

	const [locator, ...options] = query.arguments;
	if (locator === undefined || !ts.isStringLiteralLike(locator) || options.length > 0) {
		return null;
	}

	if (viewQueryFunction(checker, query.expression) !== "viewChild") {
		return null;
	}

	return locator.text;
}
