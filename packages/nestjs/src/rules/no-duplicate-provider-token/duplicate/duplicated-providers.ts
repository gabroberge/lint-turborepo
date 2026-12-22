import type { MetadataList, ModuleEntry } from "../../../module-metadata";
import { isMultiRegistrationToken, providedToken, sameToken } from "../../../module-metadata";

export interface DuplicatedProvider<Entry extends ModuleEntry> {
	/** The first entry of the array that registers the token. */
	earlier: Entry;
	later: Entry;
}

/**
 * Each entry of one `providers` array whose token an earlier entry of that
 * array already registers, in source order. Entries whose token is not
 * certain are compared with nothing, and so are the tokens under which Nest
 * keeps every provider.
 */
export function duplicatedProviders<Entry extends ModuleEntry>(
	providers: MetadataList<Entry>
): DuplicatedProvider<Entry>[] {
	const first: Entry[] = [];
	const duplicated: DuplicatedProvider<Entry>[] = [];

	for (const entry of providers.entries.filter((candidate) => !isMultiRegistrationToken(providedToken(candidate)))) {
		const earlier = first.find((candidate) => sameToken(providedToken(candidate), providedToken(entry)));

		if (earlier === undefined) {
			first.push(entry);
		} else {
			duplicated.push({ earlier, later: entry });
		}
	}

	return duplicated;
}
