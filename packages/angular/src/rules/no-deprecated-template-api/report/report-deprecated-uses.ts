import type { Context } from "@oxlint/plugins";

import type { TemplateContext } from "../../../workspace";
import { componentFindings, componentList, spanLocation } from "../../../workspace";
import { deprecatedUses } from "../uses/deprecated-uses";

/**
 * Report each use of a deprecated API where the linted file names it. A use
 * that is deprecated for only some of the components sharing a template
 * names them.
 */
export function reportDeprecatedUses(context: Context, contexts: readonly TemplateContext[]): void {
	const findings = componentFindings(contexts, deprecatedUses, (use) => use.span);

	for (const { components, everywhere, finding } of findings) {
		context.report({
			data: { api: finding.api, components: componentList(components), reason: finding.reason ?? "" },
			loc: spanLocation(context.sourceCode, finding.span),
			messageId: messageIdOf(finding.reason, everywhere)
		});
	}
}

/** The message for a use: with the reason of the deprecation when it gives one, and for the components it holds in. */
function messageIdOf(reason: string | null, everywhere: boolean): string {
	let messageId = "deprecated";

	if (reason !== null) {
		messageId = "deprecatedWithReason";
	}

	if (everywhere) {
		return messageId;
	}

	return `${messageId}InComponents`;
}
