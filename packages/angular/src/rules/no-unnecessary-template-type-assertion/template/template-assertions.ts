import type { NonNullAssert, TmplAstNode } from "@angular/compiler";

import { visitTemplate } from "../../../workspace";
import { AssertionCollector } from "./assertion-collector";

/** The non-null assertions of the template nodes, the `track` expression of a `@for` included. */
export function templateAssertions(nodes: readonly TmplAstNode[]): NonNullAssert[] {
	const collector = new AssertionCollector();
	visitTemplate(collector, nodes);

	return collector.assertions;
}
