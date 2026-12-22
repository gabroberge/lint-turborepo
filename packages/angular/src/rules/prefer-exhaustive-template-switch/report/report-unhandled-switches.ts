import type { Context } from "@oxlint/plugins";

import type { TemplateContext } from "../../../workspace";
import { reportComponentFindings } from "../../../workspace";
import { unhandledSwitches } from "../switches/unhandled-switches";

/**
 * Report each `@switch` that misses a value of its finite type, where the
 * linted file writes it. One that misses a value in only some of the
 * components sharing a template names them.
 */
export function reportUnhandledSwitches(context: Context, contexts: readonly TemplateContext[]): void {
	reportComponentFindings(context, contexts, unhandledSwitches, (found) => ({
		data: { members: found.members, type: found.type },
		messageId: "unhandled",
		span: found.span
	}));
}
