/**
 * Disallow the request scope on a class an integration registers once, when
 * the application starts. Nest instantiates a request-scoped class for a
 * request only, so such a class is not there when its integration looks for
 * it: a Passport strategy is never registered and authentication fails as
 * if it did not exist, and `@nestjs/schedule` does not register the
 * scheduled methods, which never run.
 *
 * A singleton host is a class that extends the result of
 * `PassportStrategy()` of `@nestjs/passport`, or that has an instance
 * method under `@Cron()`, `@Interval()` or `@Timeout()` of
 * `@nestjs/schedule`.
 *
 * Reported on the name of the host: its own `@Injectable` or `@Controller`
 * sets `scope: Scope.REQUEST`, `durable` or not. This is read from the file
 * alone.
 *
 * Reported on a constructor parameter of a host in the default scope: what
 * Nest injects there is request-scoped for certain, so the host becomes
 * request-scoped too. So it is when the token of the parameter, its type or
 * the argument of `@Inject()`, is the `REQUEST` token of `@nestjs/core`, a
 * class of the project that declares the request scope, or a class in the
 * default scope whose own constructor injects one of these, at any depth.
 * This is read from the module index of the TypeScript project that holds
 * the file, which is asked for once the file shows a host in the default
 * scope with constructor parameters, never before.
 *
 * Nothing is reported for a dependency that is not certain:
 * - a custom token, a type that leaves no class at run time, a class of a
 *   package;
 * - a class a provider object is registered under in any module of the
 *   project, which replaces the class and its scope, the host itself
 *   included;
 * - any dependency when a module of the project cannot be read in full,
 *   since it may hold such a provider object;
 * - a transient class, or one whose scope cannot be read, on the way;
 * - a file no `tsconfig.json` project holds.
 *
 * Injecting `ModuleRef` exempts nothing by itself.
 *
 * Deliberate limitations:
 * - A class that inherits from a strategy class, or inherits its scheduled
 *   methods, is not a host.
 * - Request scope that reaches a class through an injected property, an
 *   enhancer, a transient provider, a base class constructor or the `scope`
 *   of a provider object is not followed.
 * - No other integration is covered.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const noRequestScopeInSingletonHostRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		docs: {
			description: "Disallow the request scope on a Passport strategy or a class with scheduled methods.",
			recommended: true
		},
		messages: {
			scheduleInjectsRequest:
				"`{{host}}` becomes request-scoped because it injects the `REQUEST` object, and Nest does not register the scheduled methods of a request-scoped class. Remove this injection: a scheduled method runs outside any request.",
			scheduleInjectsScoped:
				"`{{host}}` becomes request-scoped because it injects {{chain}}, and Nest does not register the scheduled methods of a request-scoped class. Resolve `{{dependency}}` with `ModuleRef` inside the method.",
			scheduleScoped:
				"Nest does not register the scheduled methods of a request-scoped class, so they never run. Remove the scope, and resolve request-scoped providers with `ModuleRef` inside the method.",
			strategyInjectsRequest:
				"`{{host}}` becomes request-scoped because it injects the `REQUEST` object, and Nest never instantiates a request-scoped strategy. Remove this injection.",
			strategyInjectsScoped:
				"`{{host}}` becomes request-scoped because it injects {{chain}}, and Nest never instantiates a request-scoped strategy. Resolve `{{dependency}}` with `ModuleRef` inside `validate()`.",
			strategyScoped:
				"A Passport strategy is registered once, so Nest never instantiates a request-scoped one. Remove the scope, and resolve request-scoped providers with `ModuleRef` inside `validate()`."
		},
		schema: [],
		type: "problem"
	},
	name: "no-request-scope-in-singleton-host"
};
