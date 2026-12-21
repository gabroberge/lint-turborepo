import type { Context } from "@oxlint/plugins";

import type { ComponentTemplate } from "../component/component-template";
import type { TemplateCalls } from "../template/template-calls";
import type { ComponentScope } from "../types/component-scope";
import { methodCalls } from "./method-calls";
import { reportCall } from "./report-call";

/** Report each method call of `source`, typed against the component in `component`. */
export function reportMethodCalls(
	context: Context,
	source: ComponentTemplate,
	calls: TemplateCalls,
	component: ComponentScope
): void {
	for (const call of methodCalls(calls, component)) {
		reportCall(context, source, call);
	}
}
