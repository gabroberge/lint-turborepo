import type { Context } from "@oxlint/plugins";

import type { TemplateContext } from "../../../workspace";
import { componentList, spanLocation } from "../../../workspace";
import { asyncPipes } from "./async-pipes";

/**
 * Report each use of the `AsyncPipe` of `@angular/common` on the name of
 * the pipe, where the linted file writes it. A use that is that pipe for
 * only some of the components sharing a template names them.
 */
export function reportAsyncPipes(context: Context, contexts: readonly TemplateContext[]): void {
	for (const { components, everywhere, finding } of asyncPipes(contexts)) {
		const loc = spanLocation(context.sourceCode, finding.nameSpan);

		if (everywhere) {
			context.report({ loc, messageId: "asyncPipe" });

			continue;
		}

		context.report({
			data: { components: componentList(components) },
			loc,
			messageId: "asyncPipeInComponents"
		});
	}
}
