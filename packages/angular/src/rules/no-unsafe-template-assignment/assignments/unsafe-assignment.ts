import type { TemplateSpan } from "../../../workspace";

/** An expression typed `any` that a template binds to an input with a stricter type. */
export interface UnsafeAssignment {
	/** The type that the input accepts, as TypeScript prints it. */
	accepted: string;
	/** The name of the input. */
	input: string;
	/** Where the linted file writes the bound expression. */
	span: TemplateSpan;
}
