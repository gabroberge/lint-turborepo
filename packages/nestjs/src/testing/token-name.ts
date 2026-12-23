import type { TokenIdentity } from "../module-metadata";

/** The name of a declaration token, the kind of any other token: what a spec lists tokens by. */
export function tokenName(token: TokenIdentity): string {
	if (token.kind !== "declaration") {
		return token.kind;
	}

	return token.name;
}
