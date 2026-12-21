import type ts from "typescript";

/** The type of the property `name` of `owner`, or `null` when it has no such property. */
export function memberType(checker: ts.TypeChecker, owner: ts.Type, name: string): ts.Type | null {
	const property = checker.getPropertyOfType(owner, name);
	if (property === undefined) {
		return null;
	}

	return checker.getTypeOfSymbol(property);
}
