import type { TokenIdentity } from "../model/token-identity";

const NEST_CORE = "@nestjs/core";

const GLOBAL_ENHANCER_TOKENS = new Set(["APP_FILTER", "APP_GUARD", "APP_INTERCEPTOR", "APP_PIPE"]);

/**
 * Whether Nest keeps every provider registered under the token instead of the
 * last one: the global enhancer tokens of `@nestjs/core`. They are recognized
 * by their import, so a local constant with one of those names is an ordinary
 * token.
 */
export function isMultiRegistrationToken(token: TokenIdentity): boolean {
	return token.kind === "import" && token.source === NEST_CORE && GLOBAL_ENHANCER_TOKENS.has(token.name);
}
