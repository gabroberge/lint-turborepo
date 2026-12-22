import type { PoorStringKind } from "@gabroberge/typescript-ast";

import type { TemplateSpan } from "../../../workspace";
import type { SubstitutionPlace } from "./substitution";

/** An expression of a template whose value is converted to a string that is not useful text. */
export interface PoorSubstitution {
	/** The kinds of values it may hold that are converted to poor text. */
	kinds: ReadonlySet<PoorStringKind>;
	place: SubstitutionPlace;
	/** Where the linted file writes the expression. */
	span: TemplateSpan;
	/** The type of the expression, as TypeScript prints it. */
	type: string;
}
