import type { Call, SafeCall, TmplAstNode } from "@angular/compiler";

import { visitTemplate } from "../../../workspace";
import { CallCollector } from "./call-collector";

/**
 * Every call in the bound expressions of the template nodes: interpolations,
 * property and attribute bindings, control flow, `@for` tracking and `@let`.
 * Event bindings are skipped: calling a method is what a handler is for.
 */
export function templateCalls(nodes: readonly TmplAstNode[]): (Call | SafeCall)[] {
	const collector = new CallCollector();

	visitTemplate(collector, nodes);

	return collector.calls;
}
