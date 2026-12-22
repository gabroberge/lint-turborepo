import type { Call, SafeCall } from "@angular/compiler";

import type { TemplateContext } from "../../../workspace";
import { componentFindings } from "../../../workspace";
import { templateCalls } from "../template/template-calls";
import { isMethod } from "../types/is-method";

export interface MethodCall {
	call: Call | SafeCall;
	/** The components in which the call calls a method. */
	components: string[];
	/** Whether the call calls a method in every component that uses the template. */
	everywhere: boolean;
}

/**
 * The calls that call a method in at least one of the template contexts.
 * Components that share a template each read the same call: it is given
 * once, with the components in which it calls a method.
 */
export function methodCalls(contexts: readonly TemplateContext[]): MethodCall[] {
	return componentFindings(contexts, methodCallsIn, (call) => call.sourceSpan).map(
		({ components, everywhere, finding }) => ({ call: finding, components, everywhere })
	);
}

/** The calls of the context's nodes that call a method. */
function methodCallsIn(context: TemplateContext): (Call | SafeCall)[] {
	return templateCalls(context.nodes).filter((call) => isMethod(context.typeOf(call.receiver), context.checker));
}
