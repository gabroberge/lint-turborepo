import type { LineMessage } from "@gabroberge/oxlint-testing";

import type { Reports } from "./lint-with-both";

/** The expectation that both plugins report exactly `expected`. */
export function bothReport(...expected: LineMessage[]): Reports {
	return { ours: expected, sheriff: expected };
}
