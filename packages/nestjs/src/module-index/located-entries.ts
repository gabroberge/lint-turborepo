import { startOf } from "@gabroberge/oxlint-estree";

import type { LocatedEntry, SourcedEntry } from "../module-metadata";
import type { IndexedModule } from "./module-index";

/**
 * The entries of `located`, which the ESTree reader gave for the class of
 * `module`, that are the array elements `sourced` were read from, in the
 * order of `located`: the nodes a rule reports entries of the index on. An
 * entry of the index read from an array another declaration holds, in the
 * same file or in another, has no located entry.
 */
export function locatedEntries(
	module: IndexedModule,
	sourced: readonly SourcedEntry[],
	located: readonly LocatedEntry[]
): LocatedEntry[] {
	const { token } = module;
	if (token.kind !== "declaration") {
		return [];
	}

	const starts = new Set(sourced.filter((entry) => entry.file === token.file).map((entry) => entry.start));

	return located.filter((entry) => starts.has(startOf(entry.node)));
}
