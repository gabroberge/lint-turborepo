import type { Call, SafeCall } from "@angular/compiler";
import type { Context } from "@oxlint/plugins";

import { calleeText } from "./callee-text";

/** Report a method call where it is written in the template file being linted. */
export function reportTemplateFileCall(context: Context, call: Call | SafeCall): void {
	const { sourceCode } = context;

	context.report({
		data: { callee: calleeText(sourceCode.text, call) },
		loc: {
			end: sourceCode.getLocFromIndex(call.sourceSpan.end),
			start: sourceCode.getLocFromIndex(call.sourceSpan.start)
		},
		messageId: "methodCall"
	});
}
