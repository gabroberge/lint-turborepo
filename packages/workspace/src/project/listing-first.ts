import type { TsconfigProject } from "./tsconfig-project";

/**
 * The `candidates` in the order they are tried for `file`: the first whose
 * tsconfig file lists the file, then the others in their order. No program
 * is built to find it, and the candidates after it are not read. The order
 * is left as it is when none lists the file, or when a candidate that
 * cannot be read comes before any that does.
 */
export function listingFirst<Program>(
	candidates: readonly TsconfigProject<Program>[],
	file: string
): TsconfigProject<Program>[] {
	const listing = firstListing(candidates, file);
	if (listing === undefined) {
		return [...candidates];
	}

	return [listing, ...candidates.filter((project) => project !== listing)];
}

function firstListing<Program>(
	candidates: readonly TsconfigProject<Program>[],
	file: string
): TsconfigProject<Program> | undefined {
	try {
		return candidates.find((project) => project.lists(file));
	} catch {
		// The candidate that cannot be read may be the first to list the file, and it throws again if it is tried.
		return undefined;
	}
}
