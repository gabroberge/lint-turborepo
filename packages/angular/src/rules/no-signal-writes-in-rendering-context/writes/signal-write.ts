import type { TemplateSpan } from "../../../workspace";

/** A signal write that happens while Angular renders a template. */
export interface SignalWrite {
	/** The write as the message names it, such as `reads.update(…)`. */
	call: string;
	/** The getter or method of the component that holds the write, or `null` when the template writes it. */
	member: string | null;
	/** Where the linted file writes the call or the member read. */
	span: TemplateSpan;
}
