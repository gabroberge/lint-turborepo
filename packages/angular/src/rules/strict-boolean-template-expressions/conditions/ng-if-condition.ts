import type { AST, TmplAstBoundAttribute } from "@angular/compiler";
import { isDeclaredInPackage } from "@gabroberge/typescript-ast";

import type { TemplateContext } from "../../../workspace";
import { compilerCli } from "../../../workspace";

/**
 * The condition a property binding gives the `NgIf` directive of
 * `@angular/common`, as `*ngIf="visible"` and `[ngIf]="visible"` do, or
 * `null` for any other binding. The directive is the one Angular binds the
 * input to, whatever the binding is named for another directive.
 */
export function ngIfCondition(context: TemplateContext, binding: TmplAstBoundAttribute): AST | null {
	const { SymbolKind } = compilerCli();
	const symbol = context.symbolOf(binding);
	if (binding.name !== "ngIf" || symbol?.kind !== SymbolKind.Input) {
		return null;
	}

	const bindsNgIf = symbol.bindings.some((bound) => {
		const directive = context.tsSymbolOf(bound.target);

		return (
			bound.target.kind === SymbolKind.Directive &&
			directive?.name === "NgIf" &&
			(directive.declarations ?? []).some((declaration) => isDeclaredInPackage(declaration, "@angular/common"))
		);
	});
	if (!bindsNgIf) {
		return null;
	}

	return binding.value;
}
