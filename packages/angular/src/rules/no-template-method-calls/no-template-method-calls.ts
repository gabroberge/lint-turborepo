/**
 * Report method calls in the bound expressions of a component's template,
 * while allowing signal reads, which are written as calls too.
 *
 * Replaces `@angular-eslint/template/no-call-expression`, which compares names
 * only and cannot tell `title()` on a signal from `formatTotal(order)` on a
 * method. This rule asks Angular's compiler for the type of each callee, as
 * the component's template type-checks it. It lints a component's `.ts` file
 * for its inline template and host bindings, and an `.html` file for each
 * component that names it in `templateUrl`.
 *
 * Deliberate limitations:
 * - A callee Angular gives no type, or `any`, is not reported: `$any(…)` and
 *   what follows it, a `let-x` variable of a directive without a typed
 *   context, a binding to a directive the component does not import.
 * - Event bindings are not checked, nor are `@HostBinding` members or the
 *   `host` of a directive.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { templateVisitor } from "../../workspace";
import { reportMethodCalls } from "./report/report-method-calls";

export const noTemplateMethodCallsRule: PluginRule = {
	create(context) {
		return templateVisitor(context, (contexts) => {
			reportMethodCalls(context, contexts);
		});
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Disallow method calls in template expressions, while allowing signal reads.",
			recommended: false
		},
		messages: {
			methodCall:
				"`{{callee}}` is called in the template. Read a signal, a computed signal or a pure pipe instead of calling a method.",
			methodCallInComponents:
				"`{{callee}}` is called in the template, and is a method in {{components}}. Read a signal, a computed signal or a pure pipe instead of calling a method."
		},
		schema: [],
		type: "suggestion"
	},
	name: "no-template-method-calls"
};
