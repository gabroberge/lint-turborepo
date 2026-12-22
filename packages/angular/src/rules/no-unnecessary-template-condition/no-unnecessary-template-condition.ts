/**
 * Report a condition, an operator or a comparison of a component's template
 * whose outcome its types decide. It is the template counterpart of
 * typescript-eslint's `no-unnecessary-condition`, which does not see
 * templates. Reported:
 * - a condition always true or always false, such as an object, `false` or
 *   `null`; conditions are those of `strict-boolean-template-expressions`;
 * - a `?.` whose receiver is never `null` or `undefined`;
 * - a `??` whose left operand is never `null` or `undefined`, or always is;
 * - an `===`, `!==`, `==` or `!=` that compares a value never or always
 *   nullish with `null` or `undefined`, two values of the same single
 *   literal type, or a read with itself.
 *
 * Types come from Angular's type-checking of the template, so they are
 * narrowed as the template narrows them. A call, such as a signal read, is
 * not narrowed by an `@if` on the same call.
 *
 * Deliberate limitations:
 * - `any`, `unknown` and type parameters are not judged, nor is anything in
 *   a project without `strictNullChecks`.
 * - The condition of an `@if` or `NgIf` that declares an alias is written
 *   for its alias, and is not reported as always true.
 * - Comparisons of types that do not overlap are left to TypeScript, which
 *   rejects them. Relational operators, a comparison with a boolean literal,
 *   `typeof`, `in` and tautologies across operands are not judged.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { templateVisitor } from "../../workspace";
import { reportUnnecessaryFindings } from "./report/report-unnecessary-findings";

const FIX_TYPE =
	"or fix the type if it does not say the truth, as for a required input read before it is set or an array element without `noUncheckedIndexedAccess`.";

const NEVER_NULLISH = "which is never `null` or `undefined`";

export const noUnnecessaryTemplateConditionRule: PluginRule = {
	create(context) {
		return templateVisitor(context, (contexts) => {
			reportUnnecessaryFindings(context, contexts);
		});
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description:
				"Disallow template conditions, optional chains and comparisons whose outcome the types decide.",
			recommended: false
		},
		messages: {
			alwaysFalsy: `The condition on \`{{type}}\` is always false. Remove it, ${FIX_TYPE}`,
			alwaysFalsyInComponents: `The condition on \`{{type}}\` is always false in {{components}}. Remove it, ${FIX_TYPE}`,
			alwaysNullish: `The left operand of \`??\` is \`{{type}}\`, which is always \`null\` or \`undefined\`. Keep only the right operand, ${FIX_TYPE}`,
			alwaysNullishInComponents: `In {{components}}, the left operand of \`??\` is \`{{type}}\`, which is always \`null\` or \`undefined\`. Keep only the right operand, ${FIX_TYPE}`,
			alwaysTruthy: `The condition on \`{{type}}\` is always true. Remove it, ${FIX_TYPE}`,
			alwaysTruthyInComponents: `The condition on \`{{type}}\` is always true in {{components}}. Remove it, ${FIX_TYPE}`,
			constantComparison: `This comparison of \`{{left}}\` with \`{{right}}\` is always {{result}}. Remove it, ${FIX_TYPE}`,
			constantComparisonInComponents: `This comparison of \`{{left}}\` with \`{{right}}\` is always {{result}} in {{components}}. Remove it, ${FIX_TYPE}`,
			unnecessaryNullishCoalescing: `The left operand of \`??\` is \`{{type}}\`, ${NEVER_NULLISH}. Remove the \`??\` and its right operand, ${FIX_TYPE}`,
			unnecessaryNullishCoalescingInComponents: `In {{components}}, the left operand of \`??\` is \`{{type}}\`, ${NEVER_NULLISH}. Remove the \`??\` and its right operand, ${FIX_TYPE}`,
			unnecessaryOptionalChain: `This \`?.\` reads from \`{{type}}\`, ${NEVER_NULLISH}. Remove the optional chaining, ${FIX_TYPE}`,
			unnecessaryOptionalChainInComponents: `In {{components}}, this \`?.\` reads from \`{{type}}\`, ${NEVER_NULLISH}. Remove the optional chaining, ${FIX_TYPE}`
		},
		schema: [],
		type: "suggestion"
	},
	name: "no-unnecessary-template-condition"
};
