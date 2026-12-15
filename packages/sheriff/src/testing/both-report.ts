import type { Report, Reports } from "./lint-with-both";

/** The expectation that both plugins report exactly `expected`. */
export function bothReport(...expected: Report[]): Reports {
	return { ours: expected, sheriff: expected };
}
