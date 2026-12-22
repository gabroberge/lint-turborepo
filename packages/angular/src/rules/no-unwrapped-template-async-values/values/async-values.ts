import { Binary } from "@angular/compiler";

import type { TemplateContext } from "../../../workspace";
import { unwrapTemplateExpression } from "../../../workspace";
import type { AsyncUse } from "../template/async-use";
import { isDomBinding } from "../template/dom-binding";
import { templateUses } from "../template/template-uses";
import { asyncKind } from "./async-kind";
import type { AsyncValue } from "./async-value";

/**
 * The expressions of the template nodes of a context that hold an
 * observable or a promise where the template uses the value itself, each
 * once, in the order of the template: those it interpolates, uses as a
 * condition or as an operand, then those it binds to an element.
 */
export function asyncValues(context: TemplateContext): AsyncValue[] {
	const { bindings, uses } = templateUses(context.nodes);
	const bound = bindings
		.filter((binding) => isDomBinding(context, binding))
		.map((binding): AsyncUse => ({ expression: binding.value, position: "binding" }));

	return [...uses, ...bound].flatMap((use) => judged(context, use));
}

/**
 * The judgement of an expression used where its value is meant, or none when
 * it holds no async value. The value of `a && b` and of `a || b` is the one
 * of `b`, its left operand being a condition of its own.
 */
function judged(context: TemplateContext, use: AsyncUse): AsyncValue[] {
	const expression = unwrapTemplateExpression(use.expression);

	if (expression instanceof Binary && (expression.operation === "&&" || expression.operation === "||")) {
		return judged(context, { expression: expression.right, position: use.position });
	}

	const type = context.typeOf(expression);

	if (type === null) {
		return [];
	}

	const kind = asyncKind(context.checker, type);

	if (kind === null) {
		return [];
	}

	if (use.position === "condition" && context.checker.getNonNullableType(type) !== type) {
		return [];
	}

	return [
		{
			kind,
			position: use.position,
			span: { end: expression.sourceSpan.end, start: expression.sourceSpan.start },
			type: context.checker.typeToString(type)
		}
	];
}
