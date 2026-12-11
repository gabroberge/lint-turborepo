import type { ESTree } from "@oxlint/plugins";

import { enclosingDescribeCallbacks } from "../../../test-call";

interface ComparisonScope {
	isLaterCopy: (node: ESTree.Node, identity: string) => boolean;
}

/**
 * Pairing memory for one file. Identities are compared inside the innermost
 * `describe` callback around the test, or in the file when there is no
 * `describe`. Sibling describes do not share identities, even when their
 * titles match.
 *
 * `isLaterCopy` records the identity. The first copy is kept; each later copy
 * in that same scope returns `true`.
 */
export function createComparisonScope(): ComparisonScope {
	const fileScope = {};
	const seenByScope = new Map<object, Set<string>>();

	return {
		isLaterCopy: (node: ESTree.Node, identity: string): boolean => {
			const scope = enclosingDescribeCallbacks(node)[0]?.callback ?? fileScope;
			const seen = seenByScope.get(scope) ?? new Set<string>();

			seenByScope.set(scope, seen);
			if (seen.has(identity)) {
				return true;
			}

			seen.add(identity);
			return false;
		}
	};
}
