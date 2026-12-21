import type { BoundTarget, Call, DirectiveMeta, SafeCall } from "@angular/compiler";
import { parseTemplate, R3TargetBinder } from "@angular/compiler";

import { CallCollector } from "./call-collector";

export interface TemplateCalls {
	/** Resolves which names are declared by the template itself. */
	bound: BoundTarget<DirectiveMeta>;
	calls: (Call | SafeCall)[];
}

/**
 * Every call in the template's bound expressions: interpolations, property and
 * attribute bindings, control flow, `@for` tracking and `@let`. Event bindings
 * are skipped: calling a method is what a handler is for. A template that does
 * not parse gives no calls, since the Angular compiler reports it already.
 */
export function templateCalls(template: string, templateUrl: string): TemplateCalls {
	// Collapsing whitespace would shift the spans of the expressions that follow it away from the template's text.
	const parsed = parseTemplate(template, templateUrl, { preserveWhitespaces: true });
	const bound = new R3TargetBinder(null).bind({ template: parsed.nodes });

	if (parsed.errors !== null && parsed.errors.length > 0) {
		return { bound, calls: [] };
	}

	const collector = new CallCollector();

	for (const node of parsed.nodes) {
		collector.visit(node);
	}

	return { bound, calls: collector.calls };
}
