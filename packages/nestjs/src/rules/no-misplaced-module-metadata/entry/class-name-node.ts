import { unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { forwardedExpression } from "../../../forward-ref";
import type { LocatedEntry } from "../../../module-metadata";

/**
 * The expression that names the class of an entry: the `X` of
 * `forwardRef(() => X)`, without its wrappers, and the entry itself
 * otherwise.
 */
export function classNameNode(entry: LocatedEntry): ESTree.Expression {
	const { node } = entry;
	if (entry.kind !== "forward-reference" || node.type !== "CallExpression") {
		return node;
	}

	return unwrapExpression(forwardedExpression(node) ?? node);
}
