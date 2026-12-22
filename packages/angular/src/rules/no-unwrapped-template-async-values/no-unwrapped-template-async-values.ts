/**
 * Report an observable or a promise that a component's template uses where
 * its value is meant, with nothing to unwrap it. The template then gets the
 * object itself: it renders as `[object Object]`, makes a condition always
 * true or sets an element to an object. The type decides, not a `$` suffix:
 * a value is an observable when it has a callable `subscribe` member, as an
 * `Observable`, a `Subject` or anything `Subscribable` has, and a promise
 * when it has a callable `then` member. The result of a signal read is an
 * expression like any other.
 *
 * The positions are:
 * - an interpolation, in text or in an attribute, and a substitution of a
 *   template literal;
 * - a condition: the expression of an `@if` or an `@else if`, of a `when`
 *   trigger of a `@defer`, the test of a ternary, the operand of `!` and the
 *   left operand of `&&` and `||`;
 * - a property, attribute, class or style binding of an element that
 *   Angular does not bind to an input of a directive or component, the
 *   compiler checking that one against the type of the input;
 * - an operand of an arithmetic or comparison operator, `+` included.
 *
 * Deliberate limitations:
 * - The input of a pipe and its arguments are not reported: a pipe may take
 *   a stream on purpose, and the type of what it gives is the one judged.
 *   Neither are the arguments of a call, a `@let` declaration, an event
 *   handler, an input of a directive or component, nor the collection of a
 *   `@for`, which the compiler rejects.
 * - A condition on a type that may be `null` or `undefined` is a test for
 *   its presence, so it is not reported. Elsewhere that type is reported.
 * - A union with a type that is neither an observable nor a promise, or
 *   that mixes the two, is not reported. `any`, `unknown` and a type
 *   parameter without a constraint are not either.
 */
import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { templateVisitor } from "../../workspace";
import { reportAsyncValues } from "./report/report-async-values";

export const noUnwrappedTemplateAsyncValuesRule: PluginRule = {
	create(context) {
		return templateVisitor(context, (contexts) => {
			reportAsyncValues(context, contexts);
		});
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Disallow an observable or a promise that a template uses as a value without unwrapping it.",
			recommended: false
		},
		messages: {
			binding:
				"`{{type}}` is {{kind}}, so the binding gives the element the object itself, not its value. {{remedy}}",
			bindingInComponents:
				"`{{type}}` is {{kind}} in {{components}}, so the binding gives the element the object itself, not its value. {{remedy}}",
			condition: "`{{type}}` is {{kind}}, so the condition is always true, whatever it will give. {{remedy}}",
			conditionInComponents:
				"`{{type}}` is {{kind}} in {{components}}, so the condition is always true, whatever it will give. {{remedy}}",
			interpolation:
				"`{{type}}` is {{kind}}, so the interpolation renders the object itself, such as `[object Object]`, not its value. {{remedy}}",
			interpolationInComponents:
				"`{{type}}` is {{kind}} in {{components}}, so the interpolation renders the object itself, such as `[object Object]`, not its value. {{remedy}}",
			operand: "`{{type}}` is {{kind}}, so the operator works on the object itself, not its value. {{remedy}}",
			operandInComponents:
				"`{{type}}` is {{kind}} in {{components}}, so the operator works on the object itself, not its value. {{remedy}}"
		},
		schema: [],
		type: "problem"
	},
	name: "no-unwrapped-template-async-values"
};
