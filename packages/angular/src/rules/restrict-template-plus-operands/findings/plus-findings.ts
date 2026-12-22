import type { Binary } from "@angular/compiler";

import type { TemplateContext } from "../../../workspace";
import type { Operand } from "../operands/operand";
import { operandOf } from "../operands/operand-of";
import { templatePluses } from "../template/template-pluses";
import type { PlusFinding } from "./plus-finding";

/**
 * The operands of the `+` operations of a template context that do not make
 * an unambiguous addition or concatenation, in the order the template
 * writes them:
 * - an operand typed `any`, unless a `$any()` cast gives it: the `+` may add
 *   or concatenate;
 * - in a concatenation, where one operand is a string, an operand that may
 *   be nullish, an object without a `toString` of its own, or a function.
 *
 * An addition that TypeScript rejects, as `obj + 1`, is reported by the
 * compiler and not here.
 */
export function plusFindings(context: TemplateContext): PlusFinding[] {
	return templatePluses(context.nodes)
		.flatMap((plus) => operandFindings(context, plus))
		.toSorted((first, second) => first.span.start - second.span.start);
}

function finding(operand: Operand, concatenates: boolean): PlusFinding[] {
	const span = { end: operand.expression.sourceSpan.end, start: operand.expression.sourceSpan.start };

	if (operand.isAny) {
		return [{ kind: "any", poor: new Set(), span, type: operand.type }];
	}

	if (concatenates && operand.poor.size > 0) {
		return [{ kind: "poor", poor: operand.poor, span, type: operand.type }];
	}

	return [];
}

function operandFindings(context: TemplateContext, plus: Binary): PlusFinding[] {
	const operands = [operandOf(context, plus.left), operandOf(context, plus.right)].filter(
		(operand) => operand !== null
	);
	const concatenates = operands.some((operand) => operand.isString);

	return operands.flatMap((operand) => finding(operand, concatenates));
}
