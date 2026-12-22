import type { TemplateSpan } from "../../../workspace";

/** An argument typed `any` that a template gives to a parameter with a stricter type. */
export interface UnsafeArgument {
	/** The type of the parameter, as TypeScript prints it. */
	parameter: string;
	/** Where the linted file writes the argument. */
	span: TemplateSpan;
}
