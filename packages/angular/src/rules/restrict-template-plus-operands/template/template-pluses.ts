import type { Binary, TmplAstNode } from "@angular/compiler";

import { visitTemplate } from "../../../workspace";
import { PlusCollector } from "./plus-collector";

/** The `+` operations of the template nodes, the `track` expression of a `@for` included. */
export function templatePluses(nodes: readonly TmplAstNode[]): Binary[] {
	const collector = new PlusCollector();

	visitTemplate(collector, nodes);

	return collector.pluses;
}
