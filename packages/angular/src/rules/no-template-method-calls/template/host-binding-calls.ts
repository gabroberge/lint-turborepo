import { R3TargetBinder } from "@angular/compiler";

import { CallCollector } from "./call-collector";
import { parseBinding } from "./parse-binding";
import type { TemplateCalls } from "./template-calls";

/**
 * Every call in the expression of a host property binding, such as the
 * `isActive()` of `"[class.active]": "isActive()"`. An expression that does
 * not parse gives no calls, since the Angular compiler reports it already.
 */
export function hostBindingCalls(expression: string, url: string): TemplateCalls {
	const parsed = parseBinding(expression, url);
	const bound = new R3TargetBinder(null).bind({ template: [] });

	if (parsed.errors.length > 0) {
		return { bound, calls: [] };
	}

	const collector = new CallCollector();
	collector.visit(parsed);

	return { bound, calls: collector.calls };
}
