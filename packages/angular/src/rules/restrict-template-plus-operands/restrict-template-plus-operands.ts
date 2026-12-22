/**
 * Report an operand of a `+` in a component's template whose addition or
 * concatenation is ambiguous, though TypeScript accepts it. In a template
 * `+` concatenates as soon as one side is a string, and converts the other
 * side without a word. It is the template counterpart of typescript-eslint's
 * `restrict-plus-operands`, which does not see templates, and it covers
 * rendering expressions and event handlers.
 *
 * The type of each operand comes from Angular's type-checking of the
 * template. It is reported when:
 * - it is typed `any`, since `+` may then add numbers or concatenate
 *   strings: `payload.count + 1`;
 * - the other operand is a string, and it may be `null` or `undefined`, an
 *   object without a `toString` of its own, or a function, which includes a
 *   signal that is not called: `'Due ' + dueDate()`, `'Items: ' + count`.
 *   The concatenation gives `Due undefined`, `[object Object]` or the source
 *   code of the function.
 *
 * A string with a number or a boolean, two numbers, two bigints and two
 * strings are accepted. An operation that TypeScript rejects, as `obj + 1`
 * or `maybeNumber + 1`, is a compile error and is left to it. A chain
 * `a + b + c` reports each operand once.
 *
 * Deliberate limitations:
 * - An operand cast with `$any()` is not reported: it is how a template
 *   opts out.
 * - An operand that is itself a `+` is not reported as `any`: the `+` that
 *   reads the `any` is.
 * - An operand that is a union of a string and another type, as
 *   `string | number`, makes no concatenation by itself.
 * - `-`, `*` and the other operators are not read.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { templateVisitor } from "../../workspace";
import { reportPlusOperands } from "./report/report-plus-operands";

export const restrictTemplatePlusOperandsRule: PluginRule = {
	create(context) {
		return templateVisitor(context, (contexts) => {
			reportPlusOperands(context, contexts);
		});
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Disallow template `+` operands that make an ambiguous addition or concatenation.",
			recommended: false
		},
		messages: {
			anyOperand:
				"This operand of `+` is typed `any`, so `+` adds numbers or concatenates strings as its value turns out. Give it a type, or cast it with `$any()` where the ambiguity is intended.",
			anyOperandInComponents:
				"This operand of `+` is typed `any` in {{components}}, so `+` adds numbers or concatenates strings as its value turns out. Give it a type, or cast it with `$any()` where the ambiguity is intended.",
			poorOperand:
				"This `+` concatenates a string with a value of type `{{type}}`, which gives {{renders}}: {{remedy}}.",
			poorOperandInComponents:
				"This `+` concatenates a string with a value of type `{{type}}` in {{components}}, which gives {{renders}}: {{remedy}}."
		},
		schema: [],
		type: "problem"
	},
	name: "restrict-template-plus-operands"
};
