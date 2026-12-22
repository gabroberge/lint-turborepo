import type { LocatedEntry } from "../estree/located-entry";
import type { ModuleEntry } from "../model/module-entry";

/** A located entry reduced to the fields of the model, without its nodes. */
export function plainEntry(entry: LocatedEntry): ModuleEntry {
	if (entry.kind === "unknown") {
		return { kind: "unknown" };
	}

	if (entry.kind === "dynamic-module") {
		return { kind: "dynamic-module", method: entry.method, token: entry.token };
	}

	if (entry.kind !== "provider") {
		return { kind: entry.kind, token: entry.token };
	}

	if (entry.use !== "useFactory") {
		return { kind: "provider", token: entry.token, use: entry.use };
	}

	return {
		inject: {
			entries: entry.inject.entries.map((injected) => ({ token: injected.token })),
			resolved: entry.inject.resolved
		},
		kind: "provider",
		token: entry.token,
		use: "useFactory"
	};
}
