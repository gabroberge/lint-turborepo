import type { AST, TmplAstSwitchBlock } from "@angular/compiler";
import { unitTypesOf } from "@gabroberge/typescript-ast";
import type { Type } from "typescript";

import type { TemplateContext } from "../../../workspace";
import { typescript } from "../../../workspace";

/**
 * The values of a finite `@switch` expression that no `@case` handles, in
 * the order TypeScript lists them. None when the switch has a `@default` of
 * any form, when the type of its expression is open, or when the type of a
 * `@case` is not exactly one unit type: the rule then cannot tell what the
 * switch misses.
 */
export function missingMembers(context: TemplateContext, block: TmplAstSwitchBlock): Type[] {
	if (block.exhaustiveCheck !== null) {
		return [];
	}

	const type = context.typeOf(block.expression);
	if (type === null) {
		return [];
	}

	const members = unitTypesOf(typescript(), type);
	if (members === null) {
		return [];
	}

	const handled: Type[] = [];

	for (const { expression } of block.groups.flatMap((group) => group.cases)) {
		if (expression === null) {
			return [];
		}

		const value = caseValue(context, expression);
		if (value === null) {
			return [];
		}

		handled.push(value);
	}

	return members.filter((member) => !handled.some((value) => context.checker.isTypeAssignableTo(value, member)));
}

/** The one unit type a `@case` expression matches, or `null` when its type is not exactly one. */
function caseValue(context: TemplateContext, expression: AST): Type | null {
	const type = context.typeOf(expression);
	if (type === null) {
		return null;
	}

	const [value, ...others] = unitTypesOf(typescript(), type) ?? [];
	if (value === undefined || others.length > 0) {
		return null;
	}

	return value;
}
