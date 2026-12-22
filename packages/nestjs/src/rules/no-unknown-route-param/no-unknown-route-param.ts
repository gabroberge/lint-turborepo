/**
 * Disallow `@Param("name")` when no route of the handler declares `name`.
 * Nest then passes `undefined`: a pipe such as `ParseIntPipe` rejects every
 * request, and without a pipe the handler runs with `undefined`.
 *
 * Checked on the HTTP handlers of a `@Controller` class. The name is the
 * first argument of `@Param` when it is a string, written in place or read
 * from a constant of the file. It is looked up in every path the handler can
 * be reached by: each controller prefix and each path of each HTTP method
 * decorator. A name found in one of them is accepted, since a handler with
 * several paths legitimately reads a parameter only some of them declare.
 *
 * Nothing is reported for `@Param()` without a name, for a name listed in
 * `ignoredParams`, and when a prefix or a path of the handler cannot be read
 * from the file or has a wildcard without a name, which each HTTP adapter
 * names its own way.
 *
 * A name written with its colon, `@Param(":id")`, is reported with its own
 * message, whatever the paths are.
 *
 * Deliberate limitations:
 * - Only the controller file is read. A parameter of a prefix set elsewhere
 *   (`RouterModule.register`, `setGlobalPrefix`) is reported as unknown:
 *   list it in `ignoredParams`.
 * - Handlers inherited from a base class are not checked.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const noUnknownRouteParamRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [
			{
				ignoredParams: []
			}
		],
		docs: {
			description:
				"Disallow `@Param()` names that no route of the handler declares, which are always `undefined`.",
			recommended: true
		},
		messages: {
			colonInName: "`@Param()` takes the parameter name without the colon: `{{name}}`.",
			noRouteParam:
				"`{{name}}` is not a parameter of {{routes}}, so this is always `undefined`. No route parameter is declared.",
			unknownParam:
				"`{{name}}` is not a parameter of {{routes}}, so this is always `undefined`. The route parameters are: {{parameters}}."
		},
		schema: [
			{
				additionalProperties: false,
				properties: {
					ignoredParams: {
						items: {
							type: "string"
						},
						type: "array",
						uniqueItems: true
					}
				},
				type: "object"
			}
		],
		type: "problem"
	},
	name: "no-unknown-route-param"
};
