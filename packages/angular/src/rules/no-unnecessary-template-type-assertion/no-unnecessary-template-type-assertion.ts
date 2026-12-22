/**
 * Report a non-null assertion, `!`, in a component's template on a value
 * that is never `null` or `undefined` where the template writes it. It is
 * the template counterpart of typescript-eslint's
 * `no-unnecessary-type-assertion`, which does not see templates.
 *
 * The type of the operand comes from Angular's type-checking of the
 * template, so it is narrowed as the template narrows it: by an `@if`, by
 * `NgIf`, or for the alias of `@if (user(); as current)`. A call is not
 * narrowed, so `@if (user()) { {{ user()!.name }} }` keeps its `!`.
 *
 * The fix removes the `!`. It is withheld when the assertion is unnecessary
 * for only some of the components that share a template file, and when the
 * `!` is not where the template's offsets say, as in an inline template
 * written with escapes.
 *
 * Deliberate limitations:
 * - A value typed `any` or `unknown`, one whose type is a type parameter
 *   that its constraint does not make non-nullable, and one Angular gives no
 *   type are not judged.
 * - A project without `strictNullChecks` is not judged: its types say nothing
 *   of `null` and `undefined`.
 * - `?.` and `??` on a value that is never nullish are not reported.
 */
import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { templateVisitor } from "../../workspace";
import { reportUnnecessaryAssertions } from "./report/report-unnecessary-assertions";

const REMOVE = "Remove the `!`.";

export const noUnnecessaryTemplateTypeAssertionRule: PluginRule = {
	create(context) {
		return templateVisitor(context, (contexts) => {
			reportUnnecessaryAssertions(context, contexts);
		});
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Disallow non-null assertions in templates on values that are never null or undefined.",
			recommended: false
		},
		fixable: "code",
		messages: {
			unnecessary: `This \`{{type}}\` is never \`null\` or \`undefined\` where it is written. ${REMOVE}`,
			unnecessaryInComponents: `This \`{{type}}\` is never \`null\` or \`undefined\` where it is written in {{components}}. ${REMOVE}`
		},
		schema: [],
		type: "suggestion"
	},
	name: "no-unnecessary-template-type-assertion"
};
