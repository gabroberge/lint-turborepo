import type { TemplateSpan } from "../../../workspace";

export type TrackVerdict = "constantKey" | "newIdentity";

/** A `track` expression, or a value of it, that does not give `@for` a key that identifies an item. */
export interface UnstableTrack {
	/** The data of the message: the `kind` of a new identity, the `type` of a constant key. */
	data: Record<string, string>;
	/** Where the linted file writes what is reported. */
	span: TemplateSpan;
	verdict: TrackVerdict;
}
