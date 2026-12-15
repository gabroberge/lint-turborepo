import { matchesSegment } from "./matches-segment";
import type { PatternTree } from "./pattern-tree";
import { subdirectories } from "./subdirectories";

/**
 * The directories below `directory` that match a whole pattern of `tree`.
 *
 * Like Sheriff, each subdirectory follows the first pattern segment it matches only.
 */
export function matchingDirectories(tree: PatternTree, directory: string): string[] {
	const found: string[] = [];

	if ("" in tree) {
		found.push(directory);
	}

	for (const subdirectory of subdirectories(directory)) {
		const segment = subdirectory.slice(directory.length + 1);
		const pattern = Object.keys(tree).find((candidate) => matchesSegment(candidate, segment));

		if (pattern === undefined) {
			continue;
		}

		const subtree = tree[pattern] ?? {};

		if (Object.keys(subtree).length === 0) {
			found.push(subdirectory);
		} else {
			found.push(...matchingDirectories(subtree, subdirectory));
		}
	}

	return found;
}
