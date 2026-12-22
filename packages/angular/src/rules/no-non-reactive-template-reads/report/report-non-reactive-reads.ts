import type { Context } from "@oxlint/plugins";

import type { TemplateContext } from "../../../workspace";
import { componentFindings, componentList, spanLocation } from "../../../workspace";
import { nonReactiveReads } from "../reads/non-reactive-reads";

/**
 * Report each read of mutable state without a signal on the name of the
 * mutable property. A read that is one for only some of the components
 * sharing a template names them.
 */
export function reportNonReactiveReads(context: Context, contexts: readonly TemplateContext[]): void {
	const findings = componentFindings(contexts, nonReactiveReads, (read) => read.span);

	for (const { components, everywhere, finding } of findings) {
		let messageId = "nonReactiveRead";

		if (!everywhere) {
			messageId = "nonReactiveReadInComponents";
		}

		context.report({
			data: { components: componentList(components), path: finding.path },
			loc: spanLocation(context.sourceCode, finding.span),
			messageId
		});
	}
}
