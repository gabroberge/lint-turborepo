import type { Closure, ValueTrace } from "../model/value-trace";
import { calleeText } from "./callee-text";
import { reachText } from "./reach-text";

export interface TraceSummary {
	calls: string[];
	closures: ClosureSummary[];
	escaped: boolean;
	handoffs: string[];
}

interface ClosureSummary {
	registrations: string[];
	trace: TraceSummary;
}

/**
 * A trace as plain text, whichever reader made it: `method: reach` for each
 * call, `name: reach` for each handoff, and `callee(arguments): reach` for
 * each registration of a closure, an argument that is no constant string
 * being `?`.
 */
export function traceSummary(trace: ValueTrace): TraceSummary {
	return {
		calls: trace.calls.map((call) => `${call.method}: ${reachText(call.reach)}`),
		closures: trace.closures.map(closureSummary),
		escaped: trace.escaped,
		handoffs: trace.handoffs.map((handoff) => `${handoff.name}: ${reachText(handoff.reach)}`)
	};
}

function closureSummary(closure: Closure): ClosureSummary {
	return {
		registrations: closure.registrations.map((registration) => {
			const written = registration.arguments.map((argument) => argument ?? "?").join(", ");

			return `${calleeText(registration.callee)}(${written}): ${reachText(registration.reach)}`;
		}),
		trace: traceSummary(closure.trace)
	};
}
