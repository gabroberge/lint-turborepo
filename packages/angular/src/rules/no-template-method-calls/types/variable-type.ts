import type { TmplAstVariable } from "@angular/compiler";
import { TmplAstForLoopBlock, TmplAstIfBlockBranch } from "@angular/compiler";
import type ts from "typescript";

import { expressionType } from "./expression-type";
import { itemType } from "./item-type";
import type { TemplateScope } from "./template-scope";

/**
 * The type of an `@for` item or an `@if` alias. Other variables, such as
 * `$index` or the `let-` variables of an `ng-template`, have no known type.
 */
export function variableType(variable: TmplAstVariable, scope: TemplateScope): ts.Type | null {
	const owner = scope.bound.getDefinitionNodeOfSymbol(variable);

	if (owner instanceof TmplAstForLoopBlock && owner.item === variable) {
		return itemType(owner.expression, scope);
	}

	if (owner instanceof TmplAstIfBlockBranch && owner.expressionAlias === variable && owner.expression !== null) {
		return expressionType(owner.expression, scope);
	}

	return null;
}
