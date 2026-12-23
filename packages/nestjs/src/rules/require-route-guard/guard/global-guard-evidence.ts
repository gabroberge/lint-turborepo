import type { CallExpression } from "typescript";

import type { Budget, Evidence, MethodCall, ValueTrace } from "../../../application-bootstrap";
import { coverage } from "../../../application-bootstrap";

const REGISTER = "useGlobalGuards";

const PROMISE_METHODS = new Set(["catch", "finally", "then"]);

/**
 * What a trace of an application read from a program shows, by itself, of
 * its global guards: each `useGlobalGuards()` called on it with at least one
 * argument. A call without arguments registers nothing.
 *
 * Unknown, when a guard may be registered where it cannot be established:
 * in a nested function, which runs when that function is called, or in the
 * callback of a promise method called on the creation of the application.
 */
export function globalGuardEvidence(trace: ValueTrace, budget: Budget): Evidence {
	const deferred = trace.closures.some((closure) => coverage(closure.trace, globalGuardEvidence, budget) !== "never");

	return {
		reaches: trace.calls.filter(registersGuard).map((call) => call.reach),
		unknown: deferred || trace.calls.some((call) => PROMISE_METHODS.has(call.method))
	};
}

function registersGuard(call: MethodCall): boolean {
	// Every call of a trace read from a program is a node of that program.
	const node = call.node as CallExpression;

	return call.method === REGISTER && node.arguments.length > 0;
}
