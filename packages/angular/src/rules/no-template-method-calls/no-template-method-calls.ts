/**
 * Report method calls in the bound expressions of a component's template,
 * while allowing signal reads, which are written as calls too.
 *
 * Replaces `@angular-eslint/template/no-call-expression`, which compares names
 * only and cannot tell `title()` on a signal from `formatTotal(order)` on a
 * method. This rule parses templates with `@angular/compiler` and asks the
 * TypeScript type checker for the type of each callee. It lints a component's
 * `.ts` file for its inline template and host bindings, and an `.html` file
 * against the components next to it that name it in `templateUrl`. It needs
 * typed linting, so it runs under ESLint with typescript-eslint, not under
 * Oxlint.
 *
 * Names the template declares take the type of what declares them: a `@let`
 * value, the items of a `@for` collection, an `@if` condition, or the native
 * element of a `#ref`. The `track` expression of `@for` and the property
 * bindings of the decorator's `host` object are checked too.
 *
 * Deliberate limitations:
 * - A callee whose type is unknown is not reported: `let-x` variables, a
 *   `#ref` to a directive or to an element that may be a component, the
 *   items of a collection that is not array-like, `$any(…)` and what follows
 *   it, and pipes.
 * - Event bindings are not checked, nor are `@HostBinding` members.
 * - A template file is typed against its components as saved on disk, and
 *   ESLint's cache does not see changes to them.
 * - Only a template file next to its component is linted on its own. One in
 *   another directory is reported on `templateUrl`, with the line and column
 *   in the file.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const noTemplateMethodCallsRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Disallow method calls in template expressions, while allowing signal reads.",
			recommended: false,
			requiresTypeChecking: true
		},
		messages: {
			methodCall:
				"`{{callee}}` is called in the template. Read a signal, a computed signal or a pure pipe instead of calling a method.",
			methodCallInTemplateFile:
				"`{{callee}}` is called in the template at {{file}}:{{line}}:{{column}}. Read a signal, a computed signal or a pure pipe instead of calling a method."
		},
		schema: [],
		type: "suggestion"
	},
	name: "no-template-method-calls"
};
