import type { ComponentMember } from "../../../component-members";
import { componentMembers } from "../../../component-members";
import type { TemplateContext } from "../../../workspace";

/** The member `name` of the component of the context. Throws when the component has none it judges. */
export function memberNamed(context: TemplateContext, name: string): ComponentMember {
	const member = componentMembers(context).find((candidate) => candidate.name === name);
	if (member === undefined) {
		throw new Error(`${context.component} has no member ${name}`);
	}

	return member;
}
