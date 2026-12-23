import type { TemplateContext } from "../../../workspace";
import type { TemplateDeclaration } from "../declarations/template-declaration";

/**
 * Whether the declaration is the reference that the view query of the
 * component named after it resolves to: the member is a `viewChild()` or a
 * `viewChild.required()` given the name alone, and the reference is all the
 * query can match, as the only reference of this name among the
 * `declarations` of the template and outside a `@for`.
 */
export function isQueriedReference(
	context: TemplateContext,
	declaration: TemplateDeclaration,
	declarations: readonly TemplateDeclaration[]
): boolean {
	const { name, scope } = declaration;

	if (declaration.kind !== "template reference" || scope.repeated) {
		return false;
	}

	const references = declarations.filter(
		(candidate) => candidate.kind === "template reference" && candidate.name === name
	);

	return references.length === 1 && context.queriedReference(name) === name;
}
