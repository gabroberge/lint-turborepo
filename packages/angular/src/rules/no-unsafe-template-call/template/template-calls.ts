import type { TmplAstNode } from "@angular/compiler";

import { visitTemplate } from "../../../workspace";
import type { CallExpression } from "./call";
import { CallCollector } from "./call-collector";

/** The calls that the template nodes make, the `track` expression of a `@for` included. */
export function templateCalls(nodes: readonly TmplAstNode[]): CallExpression[] {
	const collector = new CallCollector();

	visitTemplate(collector, nodes);

	return [...collector.calls];
}
