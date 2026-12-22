import type { AST, TmplAstNode } from "@angular/compiler";

import { TrackCollector } from "./track-collector";

/** The `track` expression of each `@for` of the template nodes, nested ones included. */
export function trackExpressions(nodes: readonly TmplAstNode[]): AST[] {
	const collector = new TrackCollector();

	for (const node of nodes) {
		collector.visit(node);
	}

	return collector.tracks;
}
