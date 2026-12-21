import type { Call, SafeCall } from "@angular/compiler";

/** The source text of each call, sliced from the `source` it was parsed from. */
export function callTexts(source: string, calls: readonly (Call | SafeCall)[]): string[] {
	return calls.map((call) => source.slice(call.sourceSpan.start, call.sourceSpan.end));
}
