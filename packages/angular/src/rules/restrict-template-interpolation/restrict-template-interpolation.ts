/**
 * Report a value that a component's template converts to a string whose
 * text is not useful: in a text or attribute interpolation, as `{{ x }}`
 * and `title="{{ x }}"`, and in a substitution of a template literal. It is
 * the template counterpart of typescript-eslint's `restrict-template-expressions`
 * and `no-base-to-string`, which do not see templates.
 *
 * The type of each expression comes from Angular's type-checking of the
 * template, so a pipe gives the type of its value and a type is narrowed as
 * the template narrows it. It is reported when it may be:
 * - an object without a `toString` of its own, which renders
 *   `[object Object]`: an object, a promise, an observable, an array of
 *   objects;
 * - a function, a method that is not called, which renders its source code;
 * - `null` or `undefined`, in a template literal only: an interpolation
 *   renders nothing for them.
 *
 * An object that declares or inherits another `toString`, as a `Date` does,
 * and an array of values that stringify well are accepted. Each member of a
 * union is judged.
 *
 * Deliberate limitations:
 * - `any`, `unknown` and a type parameter without a constraint are not
 *   reported: Angular gives `any` to whatever it does not type, and `$any()`
 *   is how a template opts out.
 * - A signal that is not called, written alone in an interpolation, is left
 *   to Angular's own NG8109.
 * - Other bindings that convert to a string, as `[attr.label]` and
 *   `[textContent]`, are not read.
 * - An observable or a promise is an object: it is reported like any other,
 *   though another rule may report it too, with a more specific message.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { templateVisitor } from "../../workspace";
import { reportPoorSubstitutions } from "./report/report-poor-substitutions";

export const restrictTemplateInterpolationRule: PluginRule = {
	create(context) {
		return templateVisitor(context, (contexts) => {
			reportPoorSubstitutions(context, contexts);
		});
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Disallow converting to a string a value of a template whose text is not useful.",
			recommended: false
		},
		messages: {
			poorText: "This {{place}} converts a value of type `{{type}}` to {{renders}}: {{remedy}}.",
			poorTextInComponents:
				"This {{place}} converts a value of type `{{type}}` to {{renders}} in {{components}}: {{remedy}}."
		},
		schema: [],
		type: "problem"
	},
	name: "restrict-template-interpolation"
};
