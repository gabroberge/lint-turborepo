import type { AST } from "@angular/compiler";
import { Binary, TemplateLiteral } from "@angular/compiler";
import { stringificationOf, unionConstituents } from "@gabroberge/typescript-ast";

import { isUnsafeAny } from "../../../unsafe-any";
import type { TemplateContext } from "../../../workspace";
import { typescript, unparenthesized } from "../../../workspace";
import type { Operand } from "./operand";

/**
 * What an operand of a `+` is, from the type Angular gives it, or `null`
 * when Angular gives it none. Angular gives none to a template literal,
 * which is a string. An operand that is itself a `+` is not typed `any`:
 * the `+` that reads the `any` reports it.
 */
export function operandOf(context: TemplateContext, expression: AST): Operand | null {
	const inner = unparenthesized(expression);

	if (inner instanceof TemplateLiteral) {
		return { expression, isAny: false, isString: true, poor: new Set(), type: "string" };
	}

	const type = context.typeOf(inner);
	if (type === null) {
		return null;
	}

	const { TypeFlags } = typescript();
	const isPlus = inner instanceof Binary && inner.operation === "+";

	return {
		expression,
		isAny: !isPlus && isUnsafeAny(context, inner),
		isString: unionConstituents(type).every((constituent) => (constituent.flags & TypeFlags.StringLike) !== 0),
		poor: stringificationOf(typescript(), context.checker, type).poor,
		type: context.checker.typeToString(type)
	};
}
