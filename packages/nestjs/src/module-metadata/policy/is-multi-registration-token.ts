import type { TokenIdentity } from "../model/token-identity";
import { globalEnhancerToken } from "./global-enhancer-token";

/**
 * Whether Nest keeps every provider registered under the token instead of the
 * last one: the global enhancer tokens of `@nestjs/core`. They are recognized
 * by their import, so a local constant with one of those names is an ordinary
 * token.
 */
export function isMultiRegistrationToken(token: TokenIdentity): boolean {
	return globalEnhancerToken(token) !== null;
}
