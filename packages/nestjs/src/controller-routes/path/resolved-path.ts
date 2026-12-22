import type { ESTree } from "@oxlint/plugins";

import { tokenizePath } from "../../order-routes";
import type { ResolvedRoutePath } from "./route-path";

/** The resolved path `value`, given by `node` or by the absence of an argument. */
export function resolvedPath(node: ESTree.Expression | null, value: string): ResolvedRoutePath {
	return { kind: "resolved", node, segments: tokenizePath(value), value };
}
