import type { TemplateSpan } from "../../../workspace";
import type { DeclarationKind } from "../declarations/template-declaration";

/** A name that a template declares and that hides another one in the scope of its declaration. */
export interface Shadowing {
	/** What declares the hidden name in an enclosing scope, or `null` when it is a member of the component. */
	hides: DeclarationKind | null;
	/** What declares the name in the template. */
	kind: DeclarationKind;
	name: string;
	/** Where the file writes the declared name. */
	span: TemplateSpan;
}
