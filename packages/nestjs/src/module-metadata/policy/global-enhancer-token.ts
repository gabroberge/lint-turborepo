import type { TokenIdentity } from "../model/token-identity";

export interface GlobalEnhancerToken {
	/** What a provider registered under the token becomes for the whole application. */
	enhancer: "filter" | "guard" | "interceptor" | "pipe";
	/** The name `@nestjs/core` exports the token under. */
	name: string;
}

const NEST_CORE = "@nestjs/core";

const GLOBAL_ENHANCER_TOKENS: readonly GlobalEnhancerToken[] = [
	{ enhancer: "filter", name: "APP_FILTER" },
	{ enhancer: "guard", name: "APP_GUARD" },
	{ enhancer: "interceptor", name: "APP_INTERCEPTOR" },
	{ enhancer: "pipe", name: "APP_PIPE" }
];

/**
 * The global enhancer token of `@nestjs/core` that `token` is, or `null`. It
 * is recognized by its import, so a local constant with one of those names
 * is an ordinary token.
 */
export function globalEnhancerToken(token: TokenIdentity): GlobalEnhancerToken | null {
	if (token.kind !== "import" || token.source !== NEST_CORE) {
		return null;
	}

	return GLOBAL_ENHANCER_TOKENS.find((candidate) => candidate.name === token.name) ?? null;
}
