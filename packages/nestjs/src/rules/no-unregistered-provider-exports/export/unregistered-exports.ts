import type { MetadataList, ModuleEntry, ModuleMetadata, Reading } from "../../../module-metadata";
import { certainToken, exportRegistration } from "../../../module-metadata";

/**
 * The entries of `exported` whose token is certainly neither registered by
 * the `providers` of `registered` nor a module of its `imports`, in source
 * order. An entry whose token is not certain is never returned, nor is any
 * entry while an entry of `registered` that may register it cannot be read.
 * `reading` is how both were read.
 */
export function unregisteredExports<Entry extends ModuleEntry>(
	exported: MetadataList<Entry>,
	registered: ModuleMetadata,
	reading: Reading
): Entry[] {
	return exported.entries.filter(
		(entry) => exportRegistration(registered, certainToken(entry, reading), reading) === "absent"
	);
}
