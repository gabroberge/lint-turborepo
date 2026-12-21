import type { AST } from "@angular/compiler";
import { LiteralPrimitive } from "@angular/compiler";

/** The property name a keyed read's key spells as a string or number literal, or `null` for any other key. */
export function literalKey(key: AST): string | null {
	if (!(key instanceof LiteralPrimitive)) {
		return null;
	}

	if (typeof key.value !== "string" && typeof key.value !== "number") {
		return null;
	}

	return String(key.value);
}
