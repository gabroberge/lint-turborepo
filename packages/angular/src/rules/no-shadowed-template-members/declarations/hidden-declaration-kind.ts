import type { DeclarationKind, TemplateDeclaration } from "./template-declaration";

/**
 * What declares the same name in the nearest enclosing scope of the
 * declaration, or `null` when no enclosing scope does. Names declared in the
 * same scope are not enclosing: Angular rejects them itself.
 */
export function hiddenDeclarationKind(declaration: TemplateDeclaration): DeclarationKind | null {
	let scope = declaration.scope.parent;

	while (scope !== null) {
		const kind = scope.declared.get(declaration.name);
		if (kind !== undefined) {
			return kind;
		}

		scope = scope.parent;
	}

	return null;
}
