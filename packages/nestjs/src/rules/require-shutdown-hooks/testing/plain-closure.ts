import type { Closure, Registration, ValueTrace } from "../../../application-bootstrap";
import { plainTrace } from "./plain-trace";

/** A nested function that does `trace` with the value and is registered by `registrations`. */
export function plainClosure(trace: Partial<ValueTrace>, ...registrations: Registration[]): Closure {
	return { registrations, trace: plainTrace(trace) };
}
