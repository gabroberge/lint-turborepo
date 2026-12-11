import { expressionArgument, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/**
 * Returns the rows of a `.each` / `.for` table when `table` is a static array
 * with no spreads. Returns null when the table is not a static array.
 */
export function staticTableRows(
	table: ESTree.Expression | ESTree.SpreadElement | undefined
): ESTree.ArrayExpressionElement[] | null {
	const expression = expressionArgument(table);
	if (expression === null) {
		return null;
	}

	const unwrapped = unwrapExpression(expression);
	if (unwrapped.type !== "ArrayExpression") {
		return null;
	}

	if (unwrapped.elements.some((element) => element !== null && element.type === "SpreadElement")) {
		return null;
	}

	return unwrapped.elements;
}
