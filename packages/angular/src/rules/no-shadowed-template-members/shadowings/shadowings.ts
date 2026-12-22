import type { TemplateContext } from "../../../workspace";
import { hiddenDeclarationKind } from "../declarations/hidden-declaration-kind";
import { templateDeclarations } from "../declarations/template-declarations";
import type { Shadowing } from "./shadowing";

/**
 * The declarations of a template context that hide a name of an enclosing
 * scope or a member of its component. A declaration that hides both is given
 * for the nearest one, the enclosing scope's. An alias that is the value of
 * the member it is named after hides nothing a reader could mistake.
 */
export function shadowings(context: TemplateContext): Shadowing[] {
	return templateDeclarations(context.nodes).flatMap((declaration): Shadowing[] => {
		const { kind, name, span } = declaration;
		const hides = hiddenDeclarationKind(declaration);

		if (hides !== null) {
			return [{ hides, kind, name, span }];
		}

		if (!declaration.ownValue && context.isMember(name)) {
			return [{ hides: null, kind, name, span }];
		}

		return [];
	});
}
