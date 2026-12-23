import type { ValueTrace } from "../../../application-bootstrap";

/**
 * Whether the traced code calls `method` on the value anywhere: in the code
 * itself or in a function nested in it, at any depth. The functions the
 * value is handed to are not read.
 */
export function mentionsMethod(trace: ValueTrace, method: string): boolean {
	return (
		trace.calls.some((call) => call.method === method) ||
		trace.closures.some((closure) => mentionsMethod(closure.trace, method))
	);
}
