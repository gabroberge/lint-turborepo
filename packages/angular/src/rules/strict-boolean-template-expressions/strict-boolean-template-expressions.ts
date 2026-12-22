/**
 * Report an expression that a component's template uses as a condition
 * without a type that makes a sound one. It is the template counterpart of
 * typescript-eslint's `strict-boolean-expressions`, which does not see
 * templates.
 *
 * A condition is the expression of an `@if` or an `@else if`, of a `when`
 * trigger of a `@defer`, of `NgIf`, the test of a ternary, the operand of
 * `!` and the left operand of `&&` and `||`. Both operands of an `&&` or an
 * `||` that is itself a condition are conditions.
 *
 * The type of each comes from Angular's type-checking of the template, so
 * it is narrowed as the template narrows it. It is reported when:
 * - several kinds of falsy values make it false, as `0` and `undefined` do
 *   for `number | undefined`;
 * - it is always truthy, as an object or a signal that is not called;
 * - it is always falsy, as `null`.
 *
 * This is what `strict-boolean-expressions` reports with its default
 * options, and the rule has none: each of them would accept an ambiguity
 * that an explicit comparison settles in the template.
 *
 * Deliberate limitations:
 * - `any`, `unknown` and a type parameter without a constraint are not
 *   reported: Angular gives `any` to whatever it does not type, and `$any()`
 *   is how a template opts out.
 * - A class, style or attribute binding is no condition, though Angular
 *   reads its truthiness.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { templateVisitor } from "../../workspace";
import { reportLooseConditions } from "./report/report-loose-conditions";

const AMBIGUOUS = "it is false {{falsy}}. Compare it explicitly, so the condition says which case it tests.";
const ALWAYS_TRUTHY = "such a value is never falsy. Compare it explicitly, or call it if it is a signal.";
const ALWAYS_FALSY = "such a value is never truthy. Compare explicitly the value the condition is meant to test.";

export const strictBooleanTemplateExpressionsRule: PluginRule = {
	create(context) {
		return templateVisitor(context, (contexts) => {
			reportLooseConditions(context, contexts);
		});
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Disallow template conditions whose type is ambiguous, always truthy or always falsy.",
			recommended: false
		},
		messages: {
			alwaysFalsy: `The condition on \`{{type}}\` is always false: ${ALWAYS_FALSY}`,
			alwaysFalsyInComponents: `The condition on \`{{type}}\` is always false in {{components}}: ${ALWAYS_FALSY}`,
			alwaysTruthy: `The condition on \`{{type}}\` is always true: ${ALWAYS_TRUTHY}`,
			alwaysTruthyInComponents: `The condition on \`{{type}}\` is always true in {{components}}: ${ALWAYS_TRUTHY}`,
			ambiguous: `The condition on \`{{type}}\` is ambiguous: ${AMBIGUOUS}`,
			ambiguousInComponents: `The condition on \`{{type}}\` is ambiguous in {{components}}: ${AMBIGUOUS}`
		},
		schema: [],
		type: "problem"
	},
	name: "strict-boolean-template-expressions"
};
