import type { AST } from "@angular/compiler";
import { truthinessOf } from "@gabroberge/typescript-ast";

import { conditionOperands, ngIfCondition, templateConditions } from "../../../template-conditions";
import type { TemplateContext } from "../../../workspace";
import { typescript, visitTemplate } from "../../../workspace";
import type { UnnecessaryFinding } from "../findings/unnecessary-finding";
import { AliasCollector } from "../template/alias-collector";
import { constantTruthiness } from "./constant-truthiness";

/**
 * The expressions that the nodes of a template context use as a condition
 * and whose type makes it always true or always false, each once, in the
 * order of the template's conditions: those of its blocks and expressions,
 * then those it binds to `NgIf`.
 *
 * A condition that declares an alias, as `@if (user(); as current)` does,
 * is written for its alias: what only it makes a condition is not reported
 * as always true.
 */
export function constantConditions(context: TemplateContext): UnnecessaryFinding[] {
	const { conditions, inputs } = templateConditions(context.nodes);
	const bound = inputs.flatMap((input) => ngIfCondition(context, input) ?? []);
	const all = [...conditions, ...bound];
	const aliased = new Set(aliasedConditions(context));
	const tested = new Set(all.filter((condition) => !aliased.has(condition)).flatMap(conditionOperands));
	const operands = new Set(all.flatMap(conditionOperands));

	return [...operands].flatMap((operand) => judged(context, operand, tested.has(operand)));
}

function aliasedConditions(context: TemplateContext): AST[] {
	const collector = new AliasCollector();

	visitTemplate(collector, context.nodes);

	return collector.conditions;
}

/** The judgement of an expression used as a condition, or none when it may have both outcomes or is not judged. */
function judged(context: TemplateContext, expression: AST, tested: boolean): UnnecessaryFinding[] {
	const type = context.typeAtUse(expression);
	if (type === null) {
		return [];
	}

	const verdict = constantTruthiness(truthinessOf(typescript(), context.checker, type));
	if (verdict === null || (verdict === "alwaysTruthy" && !tested)) {
		return [];
	}

	return [
		{
			data: { type: context.checker.typeToString(type) },
			kind: verdict,
			span: { end: expression.sourceSpan.end, start: expression.sourceSpan.start }
		}
	];
}
