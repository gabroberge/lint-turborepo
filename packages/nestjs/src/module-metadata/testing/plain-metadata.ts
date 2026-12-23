import type { MetadataList } from "../model/metadata-list";
import type { ModuleEntry } from "../model/module-entry";
import type { ModuleMetadata } from "../model/module-metadata";
import { plainEntry } from "./plain-entry";

/** Metadata of any reader reduced to the model, without what the reader adds to its entries. */
export function plainMetadata(metadata: ModuleMetadata): ModuleMetadata {
	return {
		controllers: plainList(metadata.controllers),
		exports: plainList(metadata.exports),
		imports: plainList(metadata.imports),
		providers: plainList(metadata.providers)
	};
}

function plainList(list: MetadataList<ModuleEntry>): MetadataList<ModuleEntry> {
	return { entries: list.entries.map((entry) => plainEntry(entry)), resolved: list.resolved };
}
