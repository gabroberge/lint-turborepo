import type { MetadataList } from "../model/metadata-list";
import type { ModuleEntry } from "../model/module-entry";
import { entryToken } from "./entry-token";

/**
 * Whether a list names everything it registers: the array could be read as a
 * whole and the token of each entry is known. Only then does the absence of a
 * token from the list mean anything.
 */
export function isCompleteList(list: MetadataList<ModuleEntry>): boolean {
	return list.resolved && list.entries.every((entry) => entryToken(entry).kind !== "unknown");
}
