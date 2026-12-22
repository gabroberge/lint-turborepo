import type { Context } from "@oxlint/plugins";

import type { TemplateContext } from "../../../workspace";
import { componentList, spanLocation } from "../../../workspace";
import { impurePipes } from "./impure-pipes";

/**
 * Report each impure pipe on its name, where the linted file writes it. A
 * pipe that is impure for only some of the components sharing a template
 * names them.
 */
export function reportImpurePipes(context: Context, contexts: readonly TemplateContext[]): void {
	for (const { components, everywhere, finding } of impurePipes(contexts)) {
		const loc = spanLocation(context.sourceCode, finding.nameSpan);

		if (everywhere) {
			context.report({ data: { name: finding.name }, loc, messageId: "impurePipe" });

			continue;
		}

		context.report({
			data: { components: componentList(components), name: finding.name },
			loc,
			messageId: "impurePipeInComponents"
		});
	}
}
