import type { Context } from "@oxlint/plugins";

export interface RecordingContext {
	context: Context;
	/** What the rule passed to `context.report`, in order. */
	reports: unknown[];
}

/**
 * A rule context that records its reports, for testing a reporting helper
 * without linting a file. `sourceCode` stands in for the context's source
 * code, with only what the helper reads.
 */
export function recordingContext(sourceCode: object = {}): RecordingContext {
	const reports: unknown[] = [];
	const context = {
		report: (descriptor: unknown) => {
			reports.push(descriptor);
		},
		sourceCode
	} as unknown as Context;

	return { context, reports };
}
