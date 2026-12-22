import type { Context } from "@oxlint/plugins";

import type { TemplateContext } from "../../../workspace";
import { componentFindings, componentList, spanLocation } from "../../../workspace";
import { looseConditions } from "../conditions/loose-conditions";

/**
 * Report each expression used as a condition without a type that makes a
 * sound one, where the linted file writes it. One that is unsound for only
 * some of the components sharing a template names them.
 */
export function reportLooseConditions(context: Context, contexts: readonly TemplateContext[]): void {
	const findings = componentFindings(contexts, looseConditions, (condition) => condition.span);

	for (const { components, everywhere, finding } of findings) {
		let messageId: string = finding.verdict;

		if (!everywhere) {
			messageId = `${finding.verdict}InComponents`;
		}

		context.report({
			data: { components: componentList(components), falsy: finding.falsy, type: finding.type },
			loc: spanLocation(context.sourceCode, finding.span),
			messageId
		});
	}
}
