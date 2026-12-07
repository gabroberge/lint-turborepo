import type { ESTree } from "@oxlint/plugins";

import { unwrapExpression } from "../unwrap/unwrap-expression";
import { numberKey } from "./number-key";

/** `-1` is a unary expression, not a literal. Only the negation of a number literal is comparable. */
export function negatedNumberKey(node: ESTree.UnaryExpression): string | null {
	if (node.operator !== "-") {
		return null;
	}

	const argument = unwrapExpression(node.argument);
	if (argument.type !== "Literal" || typeof argument.value !== "number") {
		return null;
	}

	return numberKey(-argument.value);
}
