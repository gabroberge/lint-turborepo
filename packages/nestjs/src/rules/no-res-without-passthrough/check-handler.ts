import type { Context, ESTree } from "@oxlint/plugins";

import { enablePassthrough } from "./fix/enable-passthrough";
import { manualInjection } from "./injection/manual-injection";
import type { ResponseInjection } from "./injection/response-injection";
import { responseInjections } from "./injection/response-injections";
import { ignoredValues } from "./return/ignored-values";

export function checkHandler(context: Context, method: ESTree.MethodDefinition): void {
	const { sourceCode } = context;

	const injections = responseInjections(sourceCode, method);
	const manual = manualInjection(injections);
	if (manual === null) {
		return;
	}

	const parameters = injections.flatMap((injection) => injection.parameter ?? []);

	for (const value of ignoredValues(sourceCode, method.value, parameters)) {
		report(context, manual, value);
	}
}

function parameterText(parameter: string | null): string {
	if (parameter === null) {
		return "the injected parameter";
	}

	return `\`${parameter}\``;
}

function report(context: Context, manual: ResponseInjection, value: ESTree.Expression): void {
	const parameter = parameterText(manual.parameter);

	if (manual.decorator === "Next") {
		context.report({ data: { parameter }, messageId: "ignoredReturnWithNext", node: value });

		return;
	}

	context.report({
		data: { decorator: manual.decorator, parameter },
		messageId: "ignoredReturn",
		node: value,
		suggest: [
			{
				data: { decorator: manual.decorator },
				fix: (fixer) => enablePassthrough(fixer, manual.call),
				messageId: "enablePassthrough"
			}
		]
	});
}
