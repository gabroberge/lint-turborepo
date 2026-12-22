import type { TmplAstElement, TmplAstTemplate } from "@angular/compiler";
import { MatchSource } from "@angular/compiler";

import type { TemplateContext } from "../../../workspace";
import { compilerCli } from "../../../workspace";
import type { DeprecatedUse } from "./deprecated-use";
import { directiveSpan } from "./directive-span";
import { symbolDeprecation } from "./symbol-deprecation";

/**
 * The uses of deprecated components and directives by an element or a
 * template: each deprecated class whose selector matches it. A host
 * directive is not a use of the template: its host applies it.
 */
export function deprecatedDirectives(
	context: TemplateContext,
	host: TmplAstElement | TmplAstTemplate
): DeprecatedUse[] {
	const { SymbolKind } = compilerCli();
	const symbol = context.symbolOf(host);
	if (symbol === null || (symbol.kind !== SymbolKind.Element && symbol.kind !== SymbolKind.Template)) {
		return [];
	}

	const uses: DeprecatedUse[] = [];

	for (const directive of symbol.directives) {
		const deprecation = symbolDeprecation(context, directive);
		if (deprecation === null || directive.matchSource !== MatchSource.Selector) {
			continue;
		}

		uses.push({
			api: `The ${kindOf(directive.isComponent)} \`${context.tsSymbolOf(directive)?.name ?? ""}\``,
			reason: deprecation.reason,
			span: directiveSpan(host, directive.selector)
		});
	}

	return uses;
}

/** How a diagnostic calls a directive class. */
function kindOf(isComponent: boolean): string {
	if (isComponent) {
		return "component";
	}

	return "directive";
}
