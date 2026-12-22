import type { PropertyRead, SafePropertyRead, TmplAstNode } from "@angular/compiler";

import { visitTemplate } from "../../../workspace";
import { ReadCollector } from "./read-collector";

/** The property reads that render the template nodes, the `track` expression of a `@for` included. */
export function templateReads(nodes: readonly TmplAstNode[]): (PropertyRead | SafePropertyRead)[] {
	const collector = new ReadCollector();

	visitTemplate(collector, nodes);

	return collector.reads;
}
