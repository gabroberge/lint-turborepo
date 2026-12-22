/**
 * Disallow injecting or looking up `APP_GUARD`, `APP_PIPE`, `APP_FILTER` and
 * `APP_INTERCEPTOR`. A provider registered under one of them becomes a global
 * enhancer and cannot be retrieved: Nest fails to resolve the dependency at
 * startup, and `get()` throws.
 *
 * The token, bound to its import from `@nestjs/core`, is reported as the
 * argument of `@Inject()`, as an element of the `inject` of a provider object
 * with `provide` and `useFactory`, and as the first argument of `get()` or
 * `resolve()` on a receiver the file shows to be a Nest container: a name or
 * a `this` field annotated with a container type of a NestJS package, a
 * `const` initialized from `NestFactory` or from a compiled testing module,
 * and what `createNestApplication()` or `select()` give on one of those.
 *
 * Deliberate limitations:
 * - The rule is syntactic. A lookup on a receiver typed by inference, held
 *   in a `let` without an annotation, annotated with a union, or reached
 *   through another object is not reported.
 * - `@Inject(forwardRef(() => APP_GUARD))` is not reported.
 * - The `inject` of a provider object with a spread or a computed key is not
 *   read.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const noAppTokenLookupRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		docs: {
			description: "Disallow injecting or looking up the global enhancer tokens of `@nestjs/core`.",
			recommended: true
		},
		messages: {
			injection:
				"`{{token}}` registers a global {{enhancer}} and cannot be injected. Register the {{enhancer}} under its own token as well, with `useExisting`, and inject that token.",
			lookup: "`{{token}}` registers a global {{enhancer}} and cannot be looked up. Register the {{enhancer}} under its own token as well, with `useExisting`, and look that token up."
		},
		schema: [],
		type: "problem"
	},
	name: "no-app-token-lookup"
};
