import type { TmplAstNode } from "@angular/compiler";

import { visitTemplate } from "../../../workspace";
import { WriteCollector } from "./write-collector";

/** The calls and the member reads that render the template nodes, the `track` expression of a `@for` included. */
export function templateMembers(nodes: readonly TmplAstNode[]): WriteCollector {
	const collector = new WriteCollector();

	visitTemplate(collector, nodes);

	return collector;
}
