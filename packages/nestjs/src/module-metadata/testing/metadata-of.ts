import type { ModuleEntry } from "../model/module-entry";
import type { ModuleMetadata } from "../model/module-metadata";

/** Metadata whose four arrays are resolved and hold the given entries, none by default. */
export function metadataOf(entries: Partial<Record<keyof ModuleMetadata, ModuleEntry[]>> = {}): ModuleMetadata {
	return {
		controllers: { entries: entries.controllers ?? [], resolved: true },
		exports: { entries: entries.exports ?? [], resolved: true },
		imports: { entries: entries.imports ?? [], resolved: true },
		providers: { entries: entries.providers ?? [], resolved: true }
	};
}
