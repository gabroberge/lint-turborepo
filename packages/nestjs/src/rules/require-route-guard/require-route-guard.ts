/**
 * Require every HTTP handler of a `@Controller` class to be guarded, or to
 * say that it is public.
 *
 * The file decides first. A handler is accepted when it or its class has
 * `@UseGuards()` of `@nestjs/common` with at least one guard, or a decorator
 * whose name `guardDecorators` or `publicDecorators` lists. The listed names
 * are matched as written in the file (`@Public`, `@Public()`,
 * `@auth.Public()`), since a composite decorator built with
 * `applyDecorators` cannot be seen through.
 *
 * For the handlers left, the rule reads the TypeScript project of the file
 * and judges each HTTP application that serves the controller: an
 * application created with `NestFactory.create()`, whose modules are those
 * reached from its root module through `imports`. A global guard covers
 * every route of its application: a provider under `APP_GUARD` of
 * `@nestjs/core` in any of those modules, or `useGlobalGuards()` called with
 * a guard on the application, in the code that creates it or in a function
 * it is passed to. A class the controller extends covers its routes with
 * `@UseGuards()` as well.
 *
 * A handler is reported when an application serves it without any guard,
 * and nothing is uncertain in the other applications that serve it. Nothing
 * is reported when a part of the answer cannot be read: a module of the
 * application, the application instance, a base class.
 *
 * Without a project, or for a controller no application of the project
 * serves, the file is read alone: a handler without a guard is reported, and
 * a controller that extends a class is left alone.
 *
 * Deliberate limitations:
 * - The rule says a guard is declared, not that it is the right one.
 * - A module of an installed package is taken to register no global guard.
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

const REMEDY =
	"Add `@UseGuards()`, register a global guard, or mark the route as public with a decorator listed in `publicDecorators`.";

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
				"`{{handler}}` has no guard, on the handler or on its controller. Add `@UseGuards()`, or mark the route as public with a decorator listed in `publicDecorators`.",
			noGuardInApplication: `\`{{handler}}\` has no guard: none on the handler or its controller, and the application \`{{application}}\` registers no global guard. ${REMEDY}`,
			noGuardInApplications: `\`{{handler}}\` has no guard: none on the handler or its controller, and the applications {{applications}} register no global guard. ${REMEDY}`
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
