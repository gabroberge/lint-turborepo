import type { ModuleEntry } from "./module-entry";
import type { ModuleMetadata } from "./module-metadata";

/** What a module class declares: the metadata of `@Module` and what its static methods add to it. */
export interface ModuleDefinition<Entry extends ModuleEntry = ModuleEntry> {
	decorator: ModuleMetadata<Entry>;
	/** One per object a static method returns with `module` set to the class, in source order. */
	dynamic: ModuleMetadata<Entry>[];
	/**
	 * `false` when a static method may return metadata that is not in
	 * `dynamic`: one that returns module metadata in a form that cannot be
	 * read, or one inherited from a base class.
	 */
	dynamicResolved: boolean;
}
