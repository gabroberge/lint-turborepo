import type { TmplAstTextAttribute } from "@angular/compiler";

import type { ImportableDirective, TemplateContext } from "../../../workspace";
import type { DirectiveHost } from "../template/directive-hosts";
import { directiveHosts } from "../template/directive-hosts";
import { attributeMatches } from "./attribute-matches";
import { claimedAttributes } from "./claimed-attributes";

/** A static attribute that directives the component does not import match. */
export interface MissingImport {
	attribute: TmplAstTextAttribute;
	directives: readonly ImportableDirective[];
}

/** The schemas with which Angular checks no element or attribute of the template. */
const UNCHECKED_SCHEMAS = new Set(["custom-elements", "no-errors-schema"]);

/**
 * The static attributes of the template's elements that the selector of an
 * importable directive matches, while the component does not apply it, nor
 * any directive that reads the attribute. A component whose scope Angular
 * could not resolve in full, or with a schema that turns off its checks,
 * has none.
 */
export function missingImports(context: TemplateContext): MissingImport[] {
	const scope = context.scope();
	if (scope === null || scope.schemas.some((schema) => UNCHECKED_SCHEMAS.has(schema))) {
		return [];
	}

	const directives = context.importableDirectives();

	return directiveHosts(context.nodes).flatMap((host) => hostMissingImports(context, host, directives));
}

function hostMissingImports(
	context: TemplateContext,
	host: DirectiveHost,
	directives: readonly ImportableDirective[]
): MissingImport[] {
	const applied = context.appliedDirectives(host);
	const appliedClasses = new Set(applied.map((directive) => directive.declaration));
	const claimed = claimedAttributes(applied);
	const missing = new Map<TmplAstTextAttribute, ImportableDirective[]>();

	for (const { attribute, directive } of attributeMatches(host, directives)) {
		if (appliedClasses.has(directive.declaration) || claimed.has(attribute.name)) {
			continue;
		}

		missing.set(attribute, [...(missing.get(attribute) ?? []), directive]);
	}

	return [...missing].map(([attribute, matching]) => ({ attribute, directives: matching }));
}
