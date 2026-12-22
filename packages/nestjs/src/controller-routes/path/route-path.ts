import type { ESTree } from "@oxlint/plugins";

import type { PathSegment } from "../../order-routes";

export interface ResolvedRoutePath {
	kind: "resolved";
	/** The expression that gives the path, `null` when the decorator has no argument. */
	node: ESTree.Expression | null;
	/** The segments of the path, none for the root. */
	segments: PathSegment[];
	/** The path as the decorator receives it. */
	value: string;
}

/**
 * A path of a controller or handler: what it is, or that it could not be read
 * from the file, with the expression that could not be read.
 */
export type RoutePath = ResolvedRoutePath | { kind: "unresolved"; node: ESTree.Expression };
