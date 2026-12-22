/**
 * Report an expression typed `any` that a component's template binds to an
 * input of a component or a directive: a property binding, a two-way
 * binding or an attribute of a structural directive. It is the template
 * counterpart of typescript-eslint's `no-unsafe-assignment`, which does not
 * see templates. `any` is accepted by every input, so the type of the input
 * guarantees nothing about what it receives.
 *
 * What the input accepts comes from Angular's type-checking of the
 * template: a signal input or an input with a `transform` accepts what it
 * takes, not what it holds. The expression is reported, with the input and
 * the type it accepts.
 *
 * Deliberate limitations:
 * - An input that accepts `any` or `unknown` is not a destination, nor is a
 *   DOM property, an attribute, a class or a style binding, an event or a
 *   `@let`.
 * - `any` nested in the expression's type, as `any[]`, is not reported.
 * - A binding to an input that Angular checks through a type constructor,
 *   such as an `@Input` with a `transform` function, or that several
 *   directives declare, is not reported: the type it accepts is not known.
 * - A name that Angular could not resolve is not `any`: the compiler
 *   reports it. `$any(x)` is how a template opts out.
 * - The member read that gives the `any` is reported by
 *   `no-unsafe-template-member-access`, and both rules report it, as
 *   typescript-eslint's do.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { templateVisitor } from "../../workspace";
import { reportUnsafeAssignments } from "./report/report-unsafe-assignments";

const ASSIGNMENT =
	"An expression typed `any` is bound to the input `{{input}}`, which accepts `{{accepted}}`, so the binding is unchecked. Give the expression a type.";

export const noUnsafeTemplateAssignmentRule: PluginRule = {
	create(context) {
		return templateVisitor(context, (contexts) => {
			reportUnsafeAssignments(context, contexts);
		});
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Disallow binding a template value typed `any` to an input with a stricter type.",
			recommended: false
		},
		messages: {
			unsafeAssignment: ASSIGNMENT,
			unsafeAssignmentInComponents:
				"An expression typed `any` in {{components}} is bound to the input `{{input}}`, which accepts `{{accepted}}`, so the binding is unchecked there. Give the expression a type."
		},
		schema: [],
		type: "problem"
	},
	name: "no-unsafe-template-assignment"
};
