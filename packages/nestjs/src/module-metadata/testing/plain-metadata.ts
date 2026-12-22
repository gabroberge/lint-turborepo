import type { LocatedEntry } from "../estree/located-entry";
import type { MetadataList } from "../model/metadata-list";
import type { ModuleEntry } from "../model/module-entry";
import type { ModuleMetadata } from "../model/module-metadata";
import { plainEntry } from "./plain-entry";

/** Located metadata reduced to the model, without its nodes. */
export function plainMetadata(metadata: ModuleMetadata<LocatedEntry>): ModuleMetadata {
	return {
		controllers: plainList(metadata.controllers),
		exports: plainList(metadata.exports),
		imports: plainList(metadata.imports),
		providers: plainList(metadata.providers)
	};
}

function plainList(list: MetadataList<LocatedEntry>): MetadataList<ModuleEntry> {
	return { entries: list.entries.map((entry) => plainEntry(entry)), resolved: list.resolved };
}
