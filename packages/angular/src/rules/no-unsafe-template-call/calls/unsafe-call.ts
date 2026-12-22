import type { TemplateSpan } from "../../../workspace";

/** A call that the template makes of a value typed `any`. */
export interface UnsafeCall {
	/** Where the linted file writes the callee. */
	span: TemplateSpan;
}
