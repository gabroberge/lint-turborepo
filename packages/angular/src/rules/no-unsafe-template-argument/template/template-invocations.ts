import type { TmplAstNode } from "@angular/compiler";

import { visitTemplate } from "../../../workspace";
import type { Invocation } from "./invocation";
import { InvocationCollector } from "./invocation-collector";

/** The calls and the pipe expressions of the template nodes, the `track` expression of a `@for` included. */
export function templateInvocations(nodes: readonly TmplAstNode[]): Invocation[] {
	const collector = new InvocationCollector();

	visitTemplate(collector, nodes);

	return [...collector.invocations];
}
