import type { ModuleEntry } from "../model/module-entry";
import type { ModuleMetadata } from "../model/module-metadata";

/**
 * The metadata of an object that cannot be read: not an object literal, or
 * one with a spread or a computed key, which may set any of the four arrays.
 */
export function unresolvedMetadata<Entry extends ModuleEntry>(): ModuleMetadata<Entry> {
	return {
		controllers: { entries: [], resolved: false },
		exports: { entries: [], resolved: false },
		imports: { entries: [], resolved: false },
		providers: { entries: [], resolved: false }
	};
}
