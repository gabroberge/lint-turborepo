import type { TmplAstNode } from "@angular/compiler";

import { visitTemplate } from "../../../workspace";
import type { Substitution } from "../substitutions/substitution";
import { SubstitutionCollector } from "./substitution-collector";

/** The expressions that the template nodes convert to a string, the `track` expression of a `@for` included. */
export function templateSubstitutions(nodes: readonly TmplAstNode[]): Substitution[] {
	const collector = new SubstitutionCollector();

	visitTemplate(collector, nodes);

	return collector.substitutions;
}
