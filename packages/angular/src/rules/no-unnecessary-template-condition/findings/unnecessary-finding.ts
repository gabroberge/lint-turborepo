import type { TemplateSpan } from "../../../workspace";

/** A condition, a comparison or an operator of a template whose outcome the types decide. */
export interface UnnecessaryFinding {
	/** The data of the message: the types it prints, and for a comparison its result. */
	data: Record<string, string>;
	kind: UnnecessaryKind;
	/** Where the linted file writes what is reported. */
	span: TemplateSpan;
}

/** What makes an expression unnecessary, as the message of the rule names it. */
export type UnnecessaryKind =
	| "alwaysFalsy"
	| "alwaysNullish"
	| "alwaysTruthy"
	| "constantComparison"
	| "unnecessaryNullishCoalescing"
	| "unnecessaryOptionalChain";
