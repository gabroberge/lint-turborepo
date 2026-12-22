import type { TemplateSpan } from "../../../workspace";

/** A value of a `track` expression that is a new identity each time the expression is evaluated. */
export interface NewIdentity {
	/** What the value is, as a diagnostic names it. */
	kind: "array literal" | "arrow function" | "object literal";
	/** Where the linted file writes the value. */
	span: TemplateSpan;
}
