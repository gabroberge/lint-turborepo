import type { PoorStringKind } from "@gabroberge/typescript-ast";

import type { TemplateSpan } from "../../../workspace";

/**
 * An operand of a `+` that does not make an unambiguous addition or
 * concatenation: `any`, which may add or concatenate, or a value that a
 * concatenation converts to a string that is not useful text.
 */
export interface PlusFinding {
	kind: "any" | "poor";
	/** The kinds of values of the operand that stringify poorly. None for `any`. */
	poor: ReadonlySet<PoorStringKind>;
	/** Where the linted file writes the operand. */
	span: TemplateSpan;
	/** The type of the operand, as TypeScript prints it. */
	type: string;
}
