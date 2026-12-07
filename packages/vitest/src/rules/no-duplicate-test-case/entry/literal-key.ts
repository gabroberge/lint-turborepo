import type { ESTree } from "@oxlint/plugins";

import { numberKey } from "./number-key";

type LiteralExpression = Extract<ESTree.Expression, { type: "Literal" }>;

/**
 * A regular expression literal creates a new, stateful object on every
 * evaluation, so it is not comparable. A bigint is compared by its written
 * digits, which may miss an equal value written in another base.
 */
export function literalKey(literal: LiteralExpression): string | null {
	if ("regex" in literal) {
		return null;
	}

	if ("bigint" in literal) {
		return `b${literal.bigint}`;
	}

	if (typeof literal.value === "number") {
		return numberKey(literal.value);
	}

	if (typeof literal.value === "string") {
		return JSON.stringify(literal.value);
	}

	return String(literal.value);
}
