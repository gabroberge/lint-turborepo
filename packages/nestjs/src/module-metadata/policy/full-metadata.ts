import type { ModuleDefinition } from "../model/module-definition";
import type { ModuleEntry } from "../model/module-entry";
import type { ModuleMetadata } from "../model/module-metadata";
import { extendMetadata } from "./extend-metadata";
import { unresolvedMetadata } from "./unresolved-metadata";

/**
 * Everything a module may register, whichever way it is imported: the
 * metadata of `@Module` extended by every object its static methods return.
 * When a static method cannot be read, the four arrays are unresolved and
 * keep the entries that were read.
 */
export function fullMetadata<Entry extends ModuleEntry>(definition: ModuleDefinition<Entry>): ModuleMetadata<Entry> {
	const metadata = definition.dynamic.reduce(
		(extended, dynamic) => extendMetadata(extended, dynamic),
		definition.decorator
	);
	if (definition.dynamicResolved) {
		return metadata;
	}

	return extendMetadata(metadata, unresolvedMetadata<Entry>());
}
