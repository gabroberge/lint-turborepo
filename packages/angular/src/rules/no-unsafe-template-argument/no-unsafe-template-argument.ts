/**
 * Report an argument typed `any` that a component's template gives to a
 * parameter with a stricter type: an argument of a call, in rendering
 * expressions, event handlers and host bindings, and the value and the
 * arguments of a pipe. It is the template counterpart of typescript-eslint's
 * `no-unsafe-argument`, which does not see templates. `any` fits every
 * parameter, so the signature protects nothing against it.
 *
 * The parameter is the one of the signature that Angular's type-checking of
 * the template resolves the call to, and the argument is reported with its
 * type. A pipe is the call of its `transform`, with its value first.
 *
 * Deliberate limitations:
 * - A parameter typed `any` or `unknown` is not judged. Of an overloaded
 *   method or pipe, an argument is reported only where no overload accepts
 *   anything at its position, since TypeScript resolves a call with an `any`
 *   argument to the first overload that fits. The message gives the type of
 *   the parameter of that overload.
 * - A generic parameter that the call resolved from the argument itself is
 *   not judged.
 * - A callee typed `any` has no typed parameter: `no-unsafe-template-call`
 *   reports the call.
 * - The arguments from a spread on are not judged, and neither is `any`
 *   nested in the type of an argument, as `any[]`.
 * - A name that Angular could not resolve is not `any`: the compiler
 *   reports it. `$any(x)` is how a template opts out.
 * - The member read that gives the `any` is reported by
 *   `no-unsafe-template-member-access`, and both rules report it, as
 *   typescript-eslint's do.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { templateVisitor } from "../../workspace";
import { reportUnsafeArguments } from "./report/report-unsafe-arguments";

const ARGUMENT =
	"An argument typed `any` is given to a parameter typed `{{parameter}}`, so the argument is unchecked. Give the argument a type.";

export const noUnsafeTemplateArgumentRule: PluginRule = {
	create(context) {
		return templateVisitor(context, (contexts) => {
			reportUnsafeArguments(context, contexts);
		});
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Disallow giving a template value typed `any` to a typed parameter of a call or a pipe.",
			recommended: false
		},
		messages: {
			unsafeArgument: ARGUMENT,
			unsafeArgumentInComponents:
				"An argument typed `any` in {{components}} is given to a parameter typed `{{parameter}}`, so the argument is unchecked there. Give the argument a type."
		},
		schema: [],
		type: "problem"
	},
	name: "no-unsafe-template-argument"
};
