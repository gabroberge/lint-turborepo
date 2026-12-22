/**
 * Require every HTTP handler of a `@Controller` class to declare how it is
 * guarded, on the handler or on its class: `@UseGuards()` of `@nestjs/common`
 * with at least one guard, or a decorator whose name `guardDecorators` or
 * `publicDecorators` lists.
 *
 * The rule is a convention check for applications that guard their routes one
 * by one. An application that registers a global guard and marks its public
 * routes leaves it off, or lists its decorators in the options.
 *
 * The listed names are matched as written in the file (`@Public`,
 * `@Public()`, `@auth.Public()`), since a composite decorator built with
 * `applyDecorators` cannot be seen through. Both options accept a handler the
 * same way; they are separate so that the configuration says which decorators
 * guard and which declare a route public.
 *
 * Nothing is reported for a controller that extends a class, whose guards it
 * inherits.
 *
 * Deliberate limitations:
 * - The rule says a guard is declared, not that it is the right one.
 * - Guards registered with `APP_GUARD` or `useGlobalGuards()` are not seen.
 * - Handlers inherited from a base class are not checked.
 * - Resolvers, gateways and message handlers are not checked.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

const NAMES = {
	items: {
		type: "string"
	},
	type: "array",
	uniqueItems: true
};

export const requireRouteGuardRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "warn",
	meta: {
		defaultOptions: [
			{
				guardDecorators: [],
				publicDecorators: []
			}
		],
		docs: {
			description: "Require a guard, or a decorator that marks the route as public, on every HTTP handler.",
			recommended: false
		},
		messages: {
			noGuard:
				"`{{handler}}` has no guard, on the handler or on its controller. Add `@UseGuards()`, or mark the route as public with a decorator listed in `publicDecorators`."
		},
		schema: [
			{
				additionalProperties: false,
				properties: {
					guardDecorators: NAMES,
					publicDecorators: NAMES
				},
				type: "object"
			}
		],
		type: "suggestion"
	},
	name: "require-route-guard"
};
