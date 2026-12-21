import type { Call, SafeCall } from "@angular/compiler";

import type { TemplateCalls } from "../template/template-calls";
import type { ComponentScope } from "../types/component-scope";
import { isMethodCall } from "../types/is-method-call";
import type { TemplateScope } from "../types/template-scope";

/** The calls of a template that call a method, typed against `component`. */
export function methodCalls({ bound, calls }: TemplateCalls, component: ComponentScope): (Call | SafeCall)[] {
	const scope: TemplateScope = { ...component, bound };

	return calls.filter((call) => isMethodCall(call, scope));
}
