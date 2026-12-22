import type { TmplAstBoundAttribute, TmplAstBoundEvent, TmplAstTextAttribute } from "@angular/compiler";

import type { TemplateContext } from "../../../workspace";
import { compilerCli, parseSpan } from "../../../workspace";
import type { DeprecatedUse } from "./deprecated-use";
import { symbolDeprecation } from "./symbol-deprecation";

type Binding = TmplAstBoundAttribute | TmplAstBoundEvent | TmplAstTextAttribute;

/**
 * The uses of deprecated inputs and outputs by an attribute, a property
 * binding or an event binding, located by its name: each deprecated member
 * of a directive or a component that Angular binds it to. An event of the
 * element itself is no output, and a member of a deprecated directive is
 * left to the use of that directive.
 */
export function deprecatedBindings(context: TemplateContext, binding: Binding): DeprecatedUse[] {
	const { SymbolKind } = compilerCli();
	const symbol = context.symbolOf(binding);
	if (symbol === null || (symbol.kind !== SymbolKind.Input && symbol.kind !== SymbolKind.Output)) {
		return [];
	}

	let kind = "input";

	if (symbol.kind === SymbolKind.Output) {
		kind = "output";
	}

	const uses: DeprecatedUse[] = [];

	for (const bound of symbol.bindings) {
		if (bound.target.kind !== SymbolKind.Directive || symbolDeprecation(context, bound.target) !== null) {
			continue;
		}

		const deprecation = symbolDeprecation(context, bound);
		if (deprecation === null) {
			continue;
		}

		uses.push({
			api: `The ${kind} \`${binding.name}\` of \`${context.tsSymbolOf(bound.target)?.name ?? ""}\``,
			reason: deprecation.reason,
			span: parseSpan(binding.keySpan ?? binding.sourceSpan)
		});
	}

	return uses;
}
