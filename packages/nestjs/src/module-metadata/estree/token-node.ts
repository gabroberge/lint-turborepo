import type { ESTree } from "@oxlint/plugins";

import type { LocatedEntry } from "./located-entry";

/**
 * The expression that names the token of an entry, for a report on it: the
 * value of `provide` for a provider object, the entry itself otherwise.
 */
export function tokenNode(entry: LocatedEntry): ESTree.Expression {
	if (entry.kind === "provider") {
		return entry.provide;
	}

	return entry.node;
}
