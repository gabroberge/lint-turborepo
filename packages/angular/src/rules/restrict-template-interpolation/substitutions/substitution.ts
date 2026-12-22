import type { AST } from "@angular/compiler";

/** An expression of a template whose value is converted to a string. */
export interface Substitution {
	expression: AST;
	place: SubstitutionPlace;
}

/** Where a template converts a value to a string: in an interpolation, or in a substitution of a template literal. */
export type SubstitutionPlace = "interpolation" | "template literal";
