import type { Context } from "@oxlint/plugins";

import type { TemplateContext } from "../../../workspace";
import { reportComponentFindings } from "../../../workspace";
import { unsafeAssignments } from "../assignments/unsafe-assignments";

/**
 * Report each expression typed `any` that the templates bind to an input
 * with a stricter type, where the linted file writes it. One that is `any`
 * for only some of the components sharing a template file names them.
 */
export function reportUnsafeAssignments(context: Context, contexts: readonly TemplateContext[]): void {
	reportComponentFindings(context, contexts, unsafeAssignments, (assignment) => ({
		data: { accepted: assignment.accepted, input: assignment.input },
		messageId: "unsafeAssignment",
		span: assignment.span
	}));
}
