import type { Call, SafeCall } from "@angular/compiler";

import type { TemplateContext } from "../../../workspace";
import { templateCalls } from "../template/template-calls";
import { isMethod } from "../types/is-method";

export interface MethodCall {
	call: Call | SafeCall;
	/** The components in which the call calls a method. */
	components: string[];
	/** Whether the call calls a method in every component that uses the template. */
	everywhere: boolean;
}

interface WrittenCall {
	call: Call | SafeCall;
	components: string[];
	contexts: number;
}

/**
 * The calls that call a method in at least one of the template contexts.
 * Components that share a template each read the same call: it is given
 * once, with the components in which it calls a method.
 */
export function methodCalls(contexts: readonly TemplateContext[]): MethodCall[] {
	const written = new Map<string, WrittenCall>();

	for (const context of contexts) {
		for (const call of templateCalls(context.nodes)) {
			const key = `${String(call.sourceSpan.start)}:${String(call.sourceSpan.end)}`;
			const entry = written.get(key) ?? { call, components: [], contexts: 0 };

			entry.contexts += 1;

			if (isMethod(context.typeOf(call.receiver), context.checker)) {
				entry.components.push(context.component);
			}

			written.set(key, entry);
		}
	}

	return [...written.values()]
		.filter(({ components }) => components.length > 0)
		.map(({ call, components, contexts: count }) => ({
			call,
			components,
			everywhere: components.length === count
		}));
}
