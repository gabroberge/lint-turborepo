import type { TemplateContext } from "../../../workspace";
import { templateSwitches } from "../template/template-switches";
import { memberList } from "./member-list";
import { missingMembers } from "./missing-members";
import type { UnhandledSwitch } from "./unhandled-switch";

/** The `@switch` blocks of a template context that miss a value of their finite type, in the order of the template. */
export function unhandledSwitches(context: TemplateContext): UnhandledSwitch[] {
	return templateSwitches(context.nodes).flatMap((block) => {
		const missing = missingMembers(context, block);
		const type = context.typeOf(block.expression);
		if (missing.length === 0 || type === null) {
			return [];
		}

		return [
			{
				members: memberList(missing.map((member) => context.checker.typeToString(member))),
				span: { end: block.expression.sourceSpan.end, start: block.expression.sourceSpan.start },
				type: context.checker.typeToString(type)
			}
		];
	});
}
