import type { MetadataList } from "../model/metadata-list";
import type { ModuleEntry } from "../model/module-entry";
import type { ModuleMetadata } from "../model/module-metadata";

/**
 * The metadata Nest builds when `extension`, the object a static method
 * returns, extends `base`, the metadata of `@Module`: each array holds the
 * entries of both, and is resolved only when both are.
 */
export function extendMetadata<Entry extends ModuleEntry>(
	base: ModuleMetadata<Entry>,
	extension: ModuleMetadata<Entry>
): ModuleMetadata<Entry> {
	return {
		controllers: joined(base.controllers, extension.controllers),
		exports: joined(base.exports, extension.exports),
		imports: joined(base.imports, extension.imports),
		providers: joined(base.providers, extension.providers)
	};
}

function joined<Entry>(base: MetadataList<Entry>, extension: MetadataList<Entry>): MetadataList<Entry> {
	return {
		entries: [...base.entries, ...extension.entries],
		resolved: base.resolved && extension.resolved
	};
}
