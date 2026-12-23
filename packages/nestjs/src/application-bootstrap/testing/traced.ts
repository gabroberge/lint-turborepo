import type { TraceSummary } from "./trace-summary";
import { traceSummary } from "./trace-summary";
import { traceValues } from "./trace-values";

/**
 * The summary of what `code` does with the value each call of `value()`
 * gives, each reach being relative to that call. An imported function
 * cannot be read.
 */
export function traced(...code: string[]): TraceSummary[] {
	return traceValues(code, traceSummary);
}
