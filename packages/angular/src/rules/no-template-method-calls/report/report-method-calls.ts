import type { Context } from "@oxlint/plugins";

import type { ComponentTemplate } from "../component/component-template";
import type { TemplateCalls } from "../template/template-calls";
import { isMethodCall } from "../types/is-method-call";
import type { TemplateScope } from "../types/template-scope";
import { reportCall } from "./report-call";

/** Report each method call of `source`, typed against the component in `component`. */
export function reportMethodCalls(
	context: Context,
	source: ComponentTemplate,
	{ bound, calls }: TemplateCalls,
	component: Omit<TemplateScope, "bound">
): void {
	const scope: TemplateScope = { ...component, bound };

	for (const call of calls) {
		if (isMethodCall(call, scope)) {
			reportCall(context, source, call);
		}
	}
}
