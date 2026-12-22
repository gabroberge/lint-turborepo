import type { ComponentMember } from "../../../component-members";
import { componentMembers } from "../../../component-members";
import type { TemplateContext } from "../../../workspace";
import { isUsedOutsideClass } from "../uses/is-used-outside-class";

/**
 * The public members of the component that its template or its host
 * bindings reference, and that no file of the project uses outside the
 * class.
 */
export function templateOnlyMembers(context: TemplateContext): ComponentMember[] {
	const referenced = context.templateMembers();

	return componentMembers(context).filter(
		(member) =>
			member.accessibility === "public" &&
			member.declarations.some((declaration) => referenced.has(declaration)) &&
			!isUsedOutsideClass(context, member)
	);
}
