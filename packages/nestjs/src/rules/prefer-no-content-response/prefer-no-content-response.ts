/**
 * Prefer `204 No Content` for an HTTP handler that returns nothing. Such a
 * handler answers with the default status of its method, `201` for `@Post()`
 * and `200` for any other, and an empty body.
 *
 * Reported: a handler of a `@Controller` class whose return type, declared
 * or inferred, is `void`, `undefined`, a promise of them or an alias of
 * these, when it declares no status. `@HttpCode()` of `@nestjs/common`
 * declares one whatever its value, and so does a decorator whose name
 * `statusDecorators` lists, matched as written in the file, since a
 * composite decorator built with `applyDecorators` cannot be seen through.
 *
 * Nothing is reported for a handler that injects `@Res()`, `@Response()` or
 * `@Next()`, with or without `passthrough`, nor under `@Redirect()`,
 * `@Render()` or `@Sse()`. Nor for a type that can hold a value: a union
 * with one, `null`, `any`, `unknown`, a stream of `void`, a type the checker
 * cannot resolve. Nor for `never`, the type of a handler that always throws.
 *
 * The return type is read from the TypeScript program of the project that
 * holds the file, so nothing is reported for a file no `tsconfig.json`
 * project holds. The program is asked for once a handler is left that its
 * decorators, its parameters and its written return type do not decide.
 *
 * Deliberate limitations:
 * - An interceptor may turn the empty result into a body, and `204` would
 *   then be wrong. Global interceptors are not seen: an application with
 *   such an interceptor leaves the rule off.
 * - `@ApiResponse()` and `@ApiNoContentResponse()` of `@nestjs/swagger`
 *   document a status and declare none: they are not read.
 * - A handler with several HTTP method decorators is reported once, with
 *   the default status of the first.
 * - Resolvers, gateways and message handlers are not checked.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const preferNoContentResponseRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "warn",
	meta: {
		defaultOptions: [
			{
				statusDecorators: []
			}
		],
		docs: {
			description: "Prefer `204 No Content` for an HTTP handler that returns nothing and declares no status.",
			recommended: false
		},
		messages: {
			noContent:
				"`{{handler}}` returns no content but answers `{{status}}`. Declare the status: `@HttpCode(HttpStatus.NO_CONTENT)`."
		},
		schema: [
			{
				additionalProperties: false,
				properties: {
					statusDecorators: {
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
		type: "suggestion"
	},
	name: "prefer-no-content-response"
};
