import type { Context } from "@oxlint/plugins";

import type { TemplateContext } from "../workspace";
import { spanLocation } from "../workspace";
import type { ComponentMember } from "./component-member";

/**
 * Report each member that `find` gives for a component of the linted file,
 * on its name in the class, with the name as the data `member` of the
 * message `messageId`.
 */
export function reportMembers(
	context: Context,
	contexts: readonly TemplateContext[],
	find: (component: TemplateContext) => readonly ComponentMember[],
	messageId: string
): void {
	for (const component of contexts) {
		for (const member of find(component)) {
			const { nameNode } = member;

			context.report({
				data: { member: member.name },
				loc: spanLocation(context.sourceCode, { end: nameNode.getEnd(), start: nameNode.getStart() }),
				messageId
			});
		}
	}
}
