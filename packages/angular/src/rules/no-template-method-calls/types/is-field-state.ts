import type ts from "typescript";

/** What calling a Signal Forms `FieldTree` returns. */
const FIELD_STATE_TYPES = new Set(["CompatFieldState", "FieldState", "ReadonlyCompatFieldState", "ReadonlyFieldState"]);

/** Whether the type is one of the `FieldState` types that `@angular/forms` declares. */
export function isFieldState(type: ts.Type): boolean {
	const symbol = type.aliasSymbol ?? type.getSymbol();
	if (symbol === undefined || !FIELD_STATE_TYPES.has(symbol.name)) {
		return false;
	}

	return (symbol.declarations ?? []).some((declaration) =>
		declaration.getSourceFile().fileName.includes("/@angular/forms/")
	);
}
