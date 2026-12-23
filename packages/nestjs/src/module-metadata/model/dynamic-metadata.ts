import type { ModuleEntry } from "./module-entry";
import type { ModuleMetadata } from "./module-metadata";

/** What static methods add to the metadata of a module class. */
export interface DynamicMetadata<Entry extends ModuleEntry = ModuleEntry> {
	/** One per returned object that could be read, in source order. */
	metadata: ModuleMetadata<Entry>[];
	/** `false` when module metadata may be returned in a form that is not in `metadata`. */
	resolved: boolean;
}
