import type { TmplAstNode } from "@angular/compiler";
import { TmplAstBoundAttribute } from "@angular/compiler";

import { visitTemplate } from "../../../workspace";
import { AsyncUseCollector } from "./async-use-collector";

/**
 * Where the template nodes use a value itself, and their element bindings,
 * the `track` expression of a `@for` included. The bindings of a `host`
 * are nodes of their own, which bind the host element.
 */
export function templateUses(nodes: readonly TmplAstNode[]): AsyncUseCollector {
	const collector = new AsyncUseCollector();

	visitTemplate(collector, nodes);

	for (const node of nodes) {
		if (node instanceof TmplAstBoundAttribute) {
			collector.bindings.push(node);
		}
	}

	return collector;
}
