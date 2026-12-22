import type { TemplateSpan } from "../../../workspace";

/** A read of mutable state that no signal tells Angular about. */
export interface NonReactiveRead {
	/** The members read from the component down to the mutable property, such as `state.loading`. */
	path: string;
	/** Where the linted file names the mutable property. */
	span: TemplateSpan;
}
