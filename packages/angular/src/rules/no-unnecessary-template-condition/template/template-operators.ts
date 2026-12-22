import type { TmplAstNode } from "@angular/compiler";

import { visitTemplate } from "../../../workspace";
import { OperatorCollector } from "./operator-collector";

/** The comparisons, `??` operations and optional chains of the template nodes, the `track` expression of a `@for` included. */
export function templateOperators(nodes: readonly TmplAstNode[]): OperatorCollector {
	const collector = new OperatorCollector();

	visitTemplate(collector, nodes);

	return collector;
}
