import type { Budget, Closure, Evidence, MethodCall, ValueTrace } from "../../../application-bootstrap";
import { coverage } from "../../../application-bootstrap";
import { isSignalRegistration } from "../signal/is-signal-registration";
import { mentionsMethod } from "./mentions-method";

const CLOSE = "close";

const ENABLE = "enableShutdownHooks";

const NOTHING: Evidence = { reaches: [], unknown: false };

const UNKNOWN: Evidence = { reaches: [], unknown: true };

/**
 * What a trace of an application shows, by itself, of its shutdown on a
 * termination signal:
 * - each `enableShutdownHooks()` called on it;
 * - each registration of a signal handler that always closes it, the handler
 *   being a function of the traced code, with the functions it hands the
 *   application to followed within `budget`.
 *
 * A `close()` anywhere else covers nothing, since no signal leads to it.
 *
 * Unknown, when something may cover that cannot be established:
 * - `enableShutdownHooks()` in a nested function, which runs when that
 *   function is called;
 * - a nested function that closes the application without being registered
 *   for a constant signal on `process`, or that closes it under a condition
 *   or in a deeper callback;
 * - `enableShutdownHooks()` on the microservice `connectMicroservice()`
 *   returns, or that microservice leaving the reach of the analysis.
 */
export function shutdownEvidence(trace: ValueTrace, budget: Budget): Evidence {
	const enabling = trace.calls.filter((call) => call.method === ENABLE).map((call) => call.reach);
	const handlers = trace.closures.map((closure) => handlerEvidence(closure, budget));

	return {
		reaches: [...enabling, ...handlers.flatMap((evidence) => evidence.reaches)],
		unknown: handlers.some((evidence) => evidence.unknown) || trace.calls.some(mayEnableOnMicroservice)
	};
}

function closingEvidence(trace: ValueTrace): Evidence {
	return {
		reaches: trace.calls.filter((call) => call.method === CLOSE).map((call) => call.reach),
		unknown: trace.closures.some((closure) => mentionsMethod(closure.trace, CLOSE))
	};
}

function handlerEvidence(closure: Closure, budget: Budget): Evidence {
	if (mentionsMethod(closure.trace, ENABLE)) {
		return UNKNOWN;
	}

	const closing = coverage(closure.trace, closingEvidence, budget);
	if (closing === "never") {
		return NOTHING;
	}

	const signals = closure.registrations.filter(isSignalRegistration);
	if (closing !== "always" || signals.length === 0) {
		return UNKNOWN;
	}

	return { reaches: signals.map((signal) => signal.reach), unknown: false };
}

function mayEnableOnMicroservice(call: MethodCall): boolean {
	if (call.method !== "connectMicroservice") {
		return false;
	}

	const microservice = call.result();

	return microservice.escaped || microservice.handoffs.length > 0 || mentionsMethod(microservice, ENABLE);
}
