/**
 * Disallow returning a value from a handler that injects `@Res()`,
 * `@Response()` or `@Next()` without `passthrough`. Such a handler sends its
 * response itself: Nest does not send what it returns, and interceptors do
 * not see it.
 *
 * Checked on the HTTP handlers of a `@Controller` class. Each value the
 * handler returns is reported, a value returned from one branch included.
 * `{ passthrough: true }` on one `@Res()` or `@Response()` holds for the
 * whole handler, `@Next()` included.
 *
 * Nothing is reported for a bare `return`, for the returns of a nested
 * function, for a returned call that starts from an injected parameter
 * (`return res.status(200).json(body)`, `return next()`), nor when the
 * options of `@Res()` cannot be read: a variable, a spread, a computed key.
 *
 * The suggestion sets `passthrough: true` on the `@Res()` or `@Response()`.
 * It is not an autofix: the handler may also send the response itself. A
 * handler with `@Next()` alone gets no suggestion.
 *
 * Deliberate limitations:
 * - A response sent through another name (`const reply = res`, a helper that
 *   takes `res`) is not followed, so `return send(res, users)` is reported.
 * - Whether a handler that returns nothing sends a response is not checked.
 * - Handlers inherited from a base class are not checked.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const noResWithoutPassthroughRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		docs: {
			description:
				"Disallow returning a value from a handler that injects `@Res()` or `@Next()` without `passthrough`, which Nest does not send.",
			recommended: true
		},
		hasSuggestions: true,
		messages: {
			enablePassthrough: "Use `@{{decorator}}({ passthrough: true })`.",
			ignoredReturn:
				"`@{{decorator}}()` without `passthrough` turns off Nest's response handling, so Nest ignores the value this handler returns. Use `@{{decorator}}({ passthrough: true })` to have Nest send it, or send the response with {{parameter}}.",
			ignoredReturnWithNext:
				"`@Next()` turns off Nest's response handling, so Nest ignores the value this handler returns. Send the response yourself, or pass the request on with {{parameter}}."
		},
		schema: [],
		type: "problem"
	},
	name: "no-res-without-passthrough"
};
