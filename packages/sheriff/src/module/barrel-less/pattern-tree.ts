/** Module patterns grouped segment by segment. An empty subtree ends a pattern. */
export interface PatternTree {
	[segment: string]: PatternTree;
}

/** Group patterns by their first segment, so shared parent directories are read once. */
export function patternTree(patterns: readonly string[]): PatternTree {
	const groups = new Map<string, string[]>();

	for (const pattern of patterns) {
		const [first = "", ...rest] = pattern.split("/");
		const group = groups.get(first) ?? [];

		group.push(rest.join("/"));
		groups.set(first, group);
	}

	const tree: PatternTree = {};

	for (const [segment, rests] of groups) {
		if (rests.length === 1 && rests[0] === "") {
			tree[segment] = {};
		} else {
			tree[segment] = patternTree(rests);
		}
	}

	return tree;
}
