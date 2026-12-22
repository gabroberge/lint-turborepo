import type { PropertyName } from "typescript";

import type { TypeScript } from "../typescript";

/** The text of a static property name, `"computed"` for a computed one, or `null` for a private one. */
export function propertyName(ts: TypeScript, name: PropertyName): string | null {
	if (ts.isIdentifier(name)) {
		return name.text;
	}

	if (ts.isStringLiteral(name) || ts.isNumericLiteral(name)) {
		return name.text;
	}

	if (ts.isPrivateIdentifier(name)) {
		return null;
	}

	return "computed";
}
