import { declaringTypeAlias, isDeclaredInPackage } from "@gabroberge/typescript-ast";
import type ts from "typescript";

import { typescript } from "../../../workspace";

/** The Signal Forms type aliases that declare the call that reads the state of a field. */
const FIELD_ALIASES = new Set(["Field", "FieldTree"]);

/**
 * Whether the call signature is the one the `FieldTree` or `Field` type of
 * `@angular/forms` declares. `ReadonlyFieldTree`, `MaybeFieldTree` and the
 * fields of a form are all written with `FieldTree`.
 */
export function isFieldSignature(signature: ts.Signature): boolean {
	const alias = declaringTypeAlias(typescript(), signature);

	return alias !== undefined && FIELD_ALIASES.has(alias.name.text) && isDeclaredInPackage(alias, "@angular/forms");
}
