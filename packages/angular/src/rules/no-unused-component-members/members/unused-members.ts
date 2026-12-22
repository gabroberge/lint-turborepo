import type { ComponentMember } from "../../../component-members";
import { componentMembers } from "../../../component-members";
import type { TemplateContext } from "../../../workspace";
import { isClosedClass } from "../classes/is-closed-class";
import { isSideEffectField } from "./is-side-effect-field";
import { isUsedInClass } from "./is-used-in-class";

const LIFECYCLE_HOOKS = new Set([
	"ngAfterContentChecked",
	"ngAfterContentInit",
	"ngAfterViewChecked",
	"ngAfterViewInit",
	"ngDoCheck",
	"ngOnChanges",
	"ngOnDestroy",
	"ngOnInit"
]);

/**
 * The private and protected members of the component that nothing uses:
 * not its class, not its template, not its host bindings. Empty for a
 * class whose every use the rule cannot see.
 */
export function unusedMembers(context: TemplateContext): ComponentMember[] {
	if (!isClosedClass(context)) {
		return [];
	}

	const referenced = context.templateMembers();

	return componentMembers(context).filter(
		(member) =>
			member.accessibility !== "public" &&
			!LIFECYCLE_HOOKS.has(member.name) &&
			!member.declarations.some((declaration) => referenced.has(declaration)) &&
			!isUsedInClass(context.declaration, member) &&
			!isSideEffectField(context.checker, member)
	);
}
