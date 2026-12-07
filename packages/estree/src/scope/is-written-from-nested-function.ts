import type { Variable } from "@oxlint/plugins";

/**
 * Whether code in a function other than the one that declares `variable`
 * assigns it, such as a callback or a nested function declaration. Such a
 * write can run at any time the function is called.
 */
export function isWrittenFromNestedFunction(variable: Variable): boolean {
	const declaringFunction = variable.scope.variableScope;
	return variable.references.some(
		(reference) => reference.isWrite() && reference.from.variableScope !== declaringFunction
	);
}
