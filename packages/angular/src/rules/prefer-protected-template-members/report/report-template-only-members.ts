import type { Context } from "@oxlint/plugins";

import type { TemplateContext } from "../../../workspace";
import { spanLocation } from "../../../workspace";
import { templateOnlyMembers } from "../members/template-only-members";

/** Report each public member that only its component's template uses outside the class, on its name. */
export function reportTemplateOnlyMembers(context: Context, contexts: readonly TemplateContext[]): void {
	for (const component of contexts) {
		for (const member of templateOnlyMembers(component)) {
			const { nameNode } = member;

			context.report({
				data: { member: member.name },
				loc: spanLocation(context.sourceCode, { end: nameNode.getEnd(), start: nameNode.getStart() }),
				messageId: "templateOnlyMember"
			});
		}
	}
}
