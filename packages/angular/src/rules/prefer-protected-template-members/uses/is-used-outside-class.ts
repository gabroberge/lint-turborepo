import type ts from "typescript";

import type { ComponentMember } from "../../../component-members";
import type { TemplateContext } from "../../../workspace";
import { propertyAccesses } from "./property-accesses";

/**
 * Whether a property access that a file of the project writes outside the
 * component class resolves to the member, as `cart().checkout()` after
 * `viewChild(Cart)` or `fixture.componentInstance.total` in a spec of the
 * program.
 */
export function isUsedOutsideClass(context: TemplateContext, member: ComponentMember): boolean {
	const accesses = propertyAccesses(context).get(member.name) ?? [];

	return accesses.some((access) => {
		if (isInside(access, context.declaration)) {
			return false;
		}

		const declarations = context.checker.getSymbolAtLocation(access)?.declarations ?? [];

		return declarations.some((declaration) => member.declarations.includes(declaration));
	});
}

function isInside(node: ts.Node, container: ts.Node): boolean {
	return node.getSourceFile() === container.getSourceFile() && node.pos >= container.pos && node.end <= container.end;
}
