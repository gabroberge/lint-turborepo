import type { TmplAstNode } from "@angular/compiler";

import { visitTemplate } from "../../../workspace";
import { ConditionCollector } from "./condition-collector";

/** The conditions and the property bindings of the template nodes, the `track` expression of a `@for` included. */
export function templateConditions(nodes: readonly TmplAstNode[]): ConditionCollector {
	const collector = new ConditionCollector();

	visitTemplate(collector, nodes);

	return collector;
}
