import type { ModuleMetadata } from "../model/module-metadata";
import type { LocatedEntry } from "./located-entry";

/** What static methods add to the metadata of a module class. */
export interface DynamicMetadata {
	/** One per returned object that could be read, in source order. */
	metadata: ModuleMetadata<LocatedEntry>[];
	/** `false` when module metadata may be returned in a form that is not in `metadata`. */
	resolved: boolean;
}
