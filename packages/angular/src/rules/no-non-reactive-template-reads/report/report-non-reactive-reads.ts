import type { Context } from "@oxlint/plugins";

import type { TemplateContext } from "../../../workspace";
import { reportComponentFindings } from "../../../workspace";
import { nonReactiveReads } from "../reads/non-reactive-reads";

/**
 * Report each read of mutable state without a signal on the name of the
 * mutable property. A read that is one for only some of the components
 * sharing a template names them.
 */
export function reportNonReactiveReads(context: Context, contexts: readonly TemplateContext[]): void {
	reportComponentFindings(context, contexts, nonReactiveReads, (read) => ({
		data: { path: read.path },
		messageId: "nonReactiveRead",
		span: read.span
	}));
}
