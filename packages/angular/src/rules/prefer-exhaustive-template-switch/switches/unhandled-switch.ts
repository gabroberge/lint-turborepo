import type { TemplateSpan } from "../../../workspace";

/** A `@switch` over a finite set of values that it does not handle each of. */
export interface UnhandledSwitch {
	/** The values with no `@case`, as code, capped at a readable number. */
	members: string;
	/** Where the linted file writes the expression of the `@switch`. */
	span: TemplateSpan;
	/** The type of the expression, as TypeScript prints it. */
	type: string;
}
