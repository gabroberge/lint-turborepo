import type { TemplateSpan } from "../../../workspace";

/** A use of a deprecated API in a template. */
export interface DeprecatedUse {
	/** What is deprecated, as a diagnostic names it: `` `legacy` ``, ``The pipe `old` `` or ``The input `size` of `Card` ``. */
	api: string;
	/** What the `@deprecated` tag says, or `null` when it says nothing. */
	reason: string | null;
	/** Where the linted file names the API. */
	span: TemplateSpan;
}
