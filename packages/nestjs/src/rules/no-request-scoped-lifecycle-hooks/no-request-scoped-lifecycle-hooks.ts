/**
 * Disallow lifecycle hooks on a request-scoped class. Nest creates such a
 * class per request, outside the application lifecycle, and never calls
 * `onModuleInit`, `onApplicationBootstrap`, `onModuleDestroy`,
 * `beforeApplicationShutdown` or `onApplicationShutdown` on it.
 *
 * Checked on a class whose own `@Injectable` or `@Controller` sets
 * `scope: Scope.REQUEST`, `durable` or not. A hook is a method of that name,
 * with or without the `implements` clause.
 *
 * Nothing is reported for the default and transient scopes, nor for a scope
 * that cannot be read from the decorator: a variable, a spread, a computed
 * key.
 *
 * Deliberate limitations:
 * - A class that is request-scoped because it injects a request-scoped
 *   provider, or through the `scope` of a provider definition, is not seen.
 * - A hook inherited from a base class, or declared as a property holding a
 *   function, is not seen.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const noRequestScopedLifecycleHooksRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		docs: {
			description: "Disallow lifecycle hooks on a request-scoped class, which Nest never calls.",
			recommended: true
		},
		messages: {
			hookNotCalled:
				"Nest does not call `{{hook}}` on a request-scoped class. Move this work to the constructor or to a singleton provider."
		},
		schema: [],
		type: "problem"
	},
	name: "no-request-scoped-lifecycle-hooks"
};
