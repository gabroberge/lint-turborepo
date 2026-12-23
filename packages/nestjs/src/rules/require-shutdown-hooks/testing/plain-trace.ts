import type { ValueTrace } from "../../../application-bootstrap";

/** A trace with nothing in it but `parts`. */
export function plainTrace(parts: Partial<ValueTrace> = {}): ValueTrace {
	return { calls: [], closures: [], escaped: false, handoffs: [], ...parts };
}
