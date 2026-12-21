import type { Call, SafeCall } from "@angular/compiler";

/** The source of what `call` calls, in the template `text` it was parsed from. */
export function calleeText(text: string, call: Call | SafeCall): string {
	return text.slice(call.receiver.sourceSpan.start, call.receiver.sourceSpan.end);
}
