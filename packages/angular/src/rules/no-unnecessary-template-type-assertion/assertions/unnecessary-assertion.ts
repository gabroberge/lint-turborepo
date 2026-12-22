import type { TemplateSpan } from "../../../workspace";

/** A non-null assertion on a value that is never `null` or `undefined` where the template writes it. */
export interface UnnecessaryAssertion {
	/** The assertion, its operand included. */
	span: TemplateSpan;
	/** The type of the operand, as TypeScript prints it. */
	type: string;
}
