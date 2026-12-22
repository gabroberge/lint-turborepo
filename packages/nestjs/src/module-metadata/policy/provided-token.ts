import type { ModuleEntry } from "../model/module-entry";
import type { TokenIdentity } from "../model/token-identity";

/**
 * The token an entry of `providers` registers: a class written by name is its
 * own token, a provider object registers its `provide`. Any other entry
 * registers nothing that can be known, a dynamic module call and a forward
 * reference included, since neither is a provider.
 */
export function providedToken(entry: ModuleEntry): TokenIdentity {
	if (entry.kind === "provider" || entry.kind === "reference") {
		return entry.token;
	}

	return { kind: "unknown" };
}
