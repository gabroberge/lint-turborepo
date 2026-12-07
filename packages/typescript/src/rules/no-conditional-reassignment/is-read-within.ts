import { endOf, startOf } from "@gabroberge/oxlint-estree";
import type { ESTree, Variable } from "@oxlint/plugins";

/** Whether `variable` is read anywhere inside `node`, such as `x += 1` or `f(x)`. */
export function isReadWithin(variable: Variable, node: ESTree.Node): boolean {
	return variable.references.some(
		(reference) =>
			reference.isRead() &&
			startOf(reference.identifier) >= startOf(node) &&
			endOf(reference.identifier) <= endOf(node)
	);
}
