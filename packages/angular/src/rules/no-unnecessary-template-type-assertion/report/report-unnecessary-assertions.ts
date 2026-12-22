import type { Context } from "@oxlint/plugins";

import type { TemplateContext } from "../../../workspace";
import { reportComponentFindings } from "../../../workspace";
import { unnecessaryAssertions } from "../assertions/unnecessary-assertions";
import { removalFix } from "./removal-fix";

/**
 * Report each non-null assertion on a value that is never `null` or
 * `undefined`, where the linted file writes it, with a fix that removes the
 * `!`. An assertion that is unnecessary for only some of the components
 * sharing a template names them.
 */
export function reportUnnecessaryAssertions(context: Context, contexts: readonly TemplateContext[]): void {
	reportComponentFindings(context, contexts, unnecessaryAssertions, (assertion) => ({
		data: { type: assertion.type },
		fix: removalFix(context.sourceCode.text, assertion.span),
		messageId: "unnecessary",
		span: assertion.span
	}));
}
