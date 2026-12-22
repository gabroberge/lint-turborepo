import type { ModuleEntry } from "../model/module-entry";
import type { TokenIdentity } from "../model/token-identity";

/**
 * The token an entry registers or designates: a reference is its own token, a
 * provider object has the token it provides, a dynamic module call and a
 * forward reference stand for their class. An unknown entry has an unknown
 * token.
 */
export function entryToken(entry: ModuleEntry): TokenIdentity {
	if (entry.kind === "unknown") {
		return { kind: "unknown" };
	}

	return entry.token;
}
