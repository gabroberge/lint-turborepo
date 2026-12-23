import type ts from "typescript";

import { angularCompiler } from "./angular-compiler";
import { viewQueryFunction } from "./view-query-function";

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

		return viewQueryFunction(checker, initializer.expression) !== null;
	});
}
