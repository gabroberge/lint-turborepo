import type { ModuleEntry } from "../model/module-entry";

/** An entry of any reader reduced to the fields of the model, without what the reader adds beside them. */
export function plainEntry(entry: ModuleEntry): ModuleEntry {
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
