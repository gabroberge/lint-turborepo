import type { Context } from "@oxlint/plugins";

import type { TemplateContext } from "../../../workspace";
import { reportComponentFindings } from "../../../workspace";
import { unsafeMembers } from "../members/unsafe-members";

/**
 * Report each member that the templates read from a value typed `any`,
 * where the linted file writes it. One that is read from `any` for only some
 * of the components sharing a template file names them.
 */
export function reportUnsafeMembers(context: Context, contexts: readonly TemplateContext[]): void {
	reportComponentFindings(context, contexts, unsafeMembers, (member) => {
		if (member.name === null) {
			return { messageId: "unsafeKey", span: member.span };
		}

		return { data: { name: member.name }, messageId: "unsafeMember", span: member.span };
	});
}
