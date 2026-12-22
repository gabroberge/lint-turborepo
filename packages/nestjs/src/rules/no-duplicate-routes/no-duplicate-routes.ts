/**
 * Disallow a handler whose route an earlier handler of the same controller
 * already answers. Nest registers both and the first one answers every
 * request.
 *
 * Checked on the HTTP handlers of a `@Controller` class. Two routes are the
 * same when they have the same HTTP method, the same path and the same
 * version. Paths are compared without their leading and trailing slashes and
 * without the names of their parameters, so `:id` and `:userId` are the same
 * path. A handler is reported once, at the decorator of its first route that
 * an earlier handler answers: one path of an array or one version of a list
 * is enough.
 *
 * Nothing is reported for a path that cannot be read from the file, for a
 * handler whose version cannot be read (`VERSION_NEUTRAL`, a variable, a
 * `@Controller` argument that is a variable and may hold a version), for
 * `@All()` against a specific method, nor for a route repeated on one handler.
 *
 * Deliberate limitations:
 * - Routes of different controllers are not compared.
 * - Handlers inherited from a base class are not checked.
 * - Paths with a pattern (`:id(\\d+)`) are compared with their parameter names.
 * - Paths are compared with their letter case, though Express ignores it by
 *   default.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const noDuplicateRoutesRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		docs: {
			description: "Disallow a handler whose route an earlier handler of the same controller already answers.",
			recommended: true
		},
		messages: {
			duplicateRoute:
				"`{{method}} {{route}}` is already handled by `{{handler}}`, declared earlier, so it never reaches this handler."
		},
		schema: [],
		type: "problem"
	},
	name: "no-duplicate-routes"
};
