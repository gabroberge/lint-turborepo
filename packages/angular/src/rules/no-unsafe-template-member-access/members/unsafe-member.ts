import type { TemplateSpan } from "../../../workspace";

/** A member that the template reads from a value typed `any`. */
export interface UnsafeMember {
	/** The name that a property read gives, or `null` for a keyed read. */
	name: string | null;
	/** Where the linted file writes the member name, or the brackets of a key. */
	span: TemplateSpan;
}
