import type { Context } from "@oxlint/plugins";

import type { TemplateContext } from "../../../workspace";
import { reportComponentFindings } from "../../../workspace";
import { looseConditions } from "../conditions/loose-conditions";

/**
 * Report each expression used as a condition without a type that makes a
 * sound one, where the linted file writes it. One that is unsound for only
 * some of the components sharing a template names them.
 */
export function reportLooseConditions(context: Context, contexts: readonly TemplateContext[]): void {
	reportComponentFindings(context, contexts, looseConditions, (condition) => ({
		data: { falsy: condition.falsy, type: condition.type },
		messageId: condition.verdict,
		span: condition.span
	}));
}
