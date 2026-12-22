import type { MetadataList } from "./metadata-list";
import type { ModuleEntry } from "./module-entry";

/**
 * The four arrays of one module metadata object: the argument of `@Module`,
 * or an object a static method returns. A reader may produce entries that
 * carry more than the model, such as the node they were read from.
 */
export interface ModuleMetadata<Entry extends ModuleEntry = ModuleEntry> {
	controllers: MetadataList<Entry>;
	exports: MetadataList<Entry>;
	imports: MetadataList<Entry>;
	providers: MetadataList<Entry>;
}
