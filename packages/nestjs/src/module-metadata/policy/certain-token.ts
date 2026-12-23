import type { ModuleEntry } from "../model/module-entry";
import type { Reading } from "../model/reading";
import type { TokenIdentity } from "../model/token-identity";
import { namedToken } from "./named-token";

/**
 * The token an entry of `providers` registers, or an entry of `exports`
 * designates, as far as its reading tells for certain: the `provide` of a
 * provider object, or the token of a name that is certainly a token itself.
 * A call is unknown, since nothing shows what it returns.
 */
export function certainToken(entry: ModuleEntry, reading: Reading): TokenIdentity {
	if (entry.kind === "provider") {
		return entry.token;
	}

	return namedToken(entry, reading);
}
