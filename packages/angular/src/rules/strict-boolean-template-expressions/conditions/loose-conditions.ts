import type { AST } from "@angular/compiler";
import { truthinessOf } from "@gabroberge/typescript-ast";

import type { TemplateContext } from "../../../workspace";
import { typescript } from "../../../workspace";
import { conditionOperands } from "../template/condition-operands";
import { templateConditions } from "../template/template-conditions";
import { conditionVerdict } from "./condition-verdict";
import { falsyValues } from "./falsy-values";
import type { LooseCondition } from "./loose-condition";
import { ngIfCondition } from "./ng-if-condition";

/**
 * The expressions that the nodes of a template context use as a condition
 * without a type that makes a sound one, each once, in the order of the
 * template's conditions: those of its blocks and expressions, then those it
 * binds to `NgIf`.
 */
export function looseConditions(context: TemplateContext): LooseCondition[] {
	const { conditions, inputs } = templateConditions(context.nodes);
	const bound = inputs.flatMap((input) => ngIfCondition(context, input) ?? []);
	const operands = new Set([...conditions, ...bound].flatMap((condition) => conditionOperands(condition)));

	return [...operands].flatMap((operand) => judged(context, operand));
}

/** The judgement of an expression used as a condition, or none when its type makes a sound condition or is not known. */
function judged(context: TemplateContext, expression: AST): LooseCondition[] {
	const type = context.typeOf(expression);
	if (type === null) {
		return [];
	}

	const truthiness = truthinessOf(typescript(), context.checker, type);
	const verdict = conditionVerdict(truthiness);
	if (verdict === null) {
		return [];
	}

	return [
		{
			falsy: falsyValues(truthiness.falsy),
			span: { end: expression.sourceSpan.end, start: expression.sourceSpan.start },
			type: context.checker.typeToString(type),
			verdict
		}
	];
}
