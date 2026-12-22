import type { Context } from "@oxlint/plugins";

import type { TemplateContext } from "../../../workspace";
import { reportComponentFindings } from "../../../workspace";
import { unsafeArguments } from "../arguments/unsafe-arguments";

/**
 * Report each argument typed `any` that the templates give to a parameter
 * with a stricter type, where the linted file writes it. One that is `any`
 * for only some of the components sharing a template file names them.
 */
export function reportUnsafeArguments(context: Context, contexts: readonly TemplateContext[]): void {
	reportComponentFindings(context, contexts, unsafeArguments, (argument) => ({
		data: { parameter: argument.parameter },
		messageId: "unsafeArgument",
		span: argument.span
	}));
}
