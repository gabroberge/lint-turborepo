import type { Context } from "@oxlint/plugins";

import type { TemplateContext } from "../../../workspace";
import { reportComponentFindings } from "../../../workspace";
import { unnecessaryFindings } from "../findings/unnecessary-findings";

/**
 * Report each condition, `?.`, `??` and comparison whose outcome the types
 * decide, where the linted file writes it. One that is decided for only
 * some of the components sharing a template names them.
 */
export function reportUnnecessaryFindings(context: Context, contexts: readonly TemplateContext[]): void {
	reportComponentFindings(context, contexts, unnecessaryFindings, (finding) => ({
		data: finding.data,
		messageId: finding.kind,
		span: finding.span
	}));
}
