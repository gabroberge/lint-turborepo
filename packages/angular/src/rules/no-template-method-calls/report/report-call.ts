import type { Call, SafeCall } from "@angular/compiler";
import { offsetPosition } from "@gabroberge/oxlint-estree";
import type { Context } from "@oxlint/plugins";
import { basename } from "node:path";

import type { ComponentTemplate } from "../component/component-template";

/**
 * Report a method call: at its position in an inline template, on the whole
 * template when positions are unknown, or on `templateUrl` with the line and
 * column in the template file.
 */
export function reportCall(context: Context, template: ComponentTemplate, call: Call | SafeCall): void {
	const callee = template.text.slice(call.receiver.sourceSpan.start, call.receiver.sourceSpan.end);

	if (template.kind === "external") {
		const position = offsetPosition(template.text, call.sourceSpan.start);

		context.report({
			data: {
				callee,
				column: String(position.column),
				file: basename(template.file),
				line: String(position.line)
			},
			messageId: "methodCallInTemplateFile",
			node: template.node
		});

		return;
	}

	if (template.start === null) {
		context.report({ data: { callee }, messageId: "methodCall", node: template.node });

		return;
	}

	context.report({
		data: { callee },
		loc: {
			end: context.sourceCode.getLocFromIndex(template.start + call.sourceSpan.end),
			start: context.sourceCode.getLocFromIndex(template.start + call.sourceSpan.start)
		},
		messageId: "methodCall"
	});
}
