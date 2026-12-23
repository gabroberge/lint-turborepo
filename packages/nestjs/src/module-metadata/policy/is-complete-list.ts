import type { MetadataList } from "../model/metadata-list";
import type { ModuleEntry } from "../model/module-entry";
import type { TokenIdentity } from "../model/token-identity";
import { entryToken } from "./entry-token";

/**
 * Whether a list names everything it registers: the array could be read as a
 * whole and the token of each entry is known. Only then does the absence of a
 * token from the list mean anything. `tokenOf` reads the token of an entry
 * the way the array at hand requires, `entryToken` by default.
 */
export function isCompleteList(
	list: MetadataList<ModuleEntry>,
	tokenOf: (entry: ModuleEntry) => TokenIdentity = entryToken
): boolean {
	return list.resolved && list.entries.every((entry) => tokenOf(entry).kind !== "unknown");
}
