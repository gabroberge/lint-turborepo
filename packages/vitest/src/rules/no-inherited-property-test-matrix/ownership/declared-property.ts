import { propertyName } from "@gabroberge/typescript-ast";
import type { PropertyName } from "typescript";
import ts from "typescript";

/** The property a member name declares: none for a private name, unknown for a computed one. */
export function declaredProperty(name: PropertyName): readonly string[] | null {
	const property = propertyName(ts, name);
	if (property === "computed") {
		return null;
	}

	if (property === null) {
		return [];
	}

	return [property];
}
