/**
 * Report a call that a component's template makes of a value typed `any`: a
 * call, a safe call (`?.()`) or a tagged template literal, in rendering
 * expressions, event handlers and host bindings. It is the template
 * counterpart of typescript-eslint's `no-unsafe-call`, which does not see
 * templates.
 *
 * The type of the callee comes from Angular's type-checking of the
 * template, so it is narrowed as the template narrows it. The call is
 * reported on its callee.
 *
 * Deliberate limitations:
 * - A callee typed `Function` or `unknown` is not reported.
 * - A name that Angular could not resolve is not `any`: the compiler reports
 *   it.
 * - `$any(x)` is how a template opts out: a call of it, or of a member of
 *   it, is not reported.
 * - The member that gives the callee, as `format` of `legacy.format()`, is
 *   reported by `no-unsafe-template-member-access`, and both rules report
 *   it, as typescript-eslint's do.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { templateVisitor } from "../../workspace";
import { reportUnsafeCalls } from "./report/report-unsafe-calls";

const CALL =
	"A value typed `any` is called, so neither the call nor its arguments are checked. Give the callee a type.";

export const noUnsafeTemplateCallRule: PluginRule = {
	create(context) {
		return templateVisitor(context, (contexts) => {
			reportUnsafeCalls(context, contexts);
		});
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Disallow calling a template value typed `any`.",
			recommended: false
		},
		messages: {
			unsafeCall: CALL,
			unsafeCallInComponents:
				"A value typed `any` in {{components}} is called, so neither the call nor its arguments are checked there. Give the callee a type."
		},
		schema: [],
		type: "problem"
	},
	name: "no-unsafe-template-call"
};
