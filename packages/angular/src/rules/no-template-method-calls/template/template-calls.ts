import type { Call, SafeCall, TmplAstNode } from "@angular/compiler";

import { CallCollector } from "./call-collector";

/**
 * Every call in the bound expressions of the template nodes: interpolations,
 * property and attribute bindings, control flow, `@for` tracking and `@let`.
 * Event bindings are skipped: calling a method is what a handler is for.
 */
export function templateCalls(nodes: readonly TmplAstNode[]): (Call | SafeCall)[] {
	const collector = new CallCollector();

	for (const node of nodes) {
		collector.visit(node);
	}

	return collector.calls;
}
