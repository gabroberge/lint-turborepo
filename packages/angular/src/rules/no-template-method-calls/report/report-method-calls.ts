import type { Context } from "@oxlint/plugins";

import type { TemplateContext } from "../../../workspace";
import { componentList, spanLocation } from "../../../workspace";
import { calleeText } from "./callee-text";
import { methodCalls } from "./method-calls";

/**
 * Report each method call where the linted file writes it. A call that is a
 * method for only some of the components sharing a template names them.
 */
export function reportMethodCalls(context: Context, contexts: readonly TemplateContext[]): void {
	const { sourceCode } = context;

	for (const { call, components, everywhere } of methodCalls(contexts)) {
		const callee = calleeText(sourceCode.text, call);
		const loc = spanLocation(sourceCode, call.sourceSpan);

		if (everywhere) {
			context.report({ data: { callee }, loc, messageId: "methodCall" });

			continue;
		}

		context.report({
			data: { callee, components: componentList(components) },
			loc,
			messageId: "methodCallInComponents"
		});
	}
}
