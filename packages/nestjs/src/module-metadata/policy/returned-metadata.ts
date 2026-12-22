import type { DynamicMetadata } from "../model/dynamic-metadata";
import type { ModuleEntry } from "../model/module-entry";
import type { ModuleMetadata } from "../model/module-metadata";

/**
 * What a static method adds to its module, from the metadata objects read
 * among its `returns` returned expressions. A method returns module metadata
 * when one of its returns is such an object, or when it is `declared` as
 * returning a dynamic module. It is then resolved only when every one of its
 * returns was read. Any other method adds nothing.
 */
export function returnedMetadata<Entry extends ModuleEntry>(
	metadata: ModuleMetadata<Entry>[],
	returns: number,
	declared: boolean
): DynamicMetadata<Entry> {
	if (metadata.length === 0 && !declared) {
		return { metadata, resolved: true };
	}

	return { metadata, resolved: metadata.length === returns };
}
