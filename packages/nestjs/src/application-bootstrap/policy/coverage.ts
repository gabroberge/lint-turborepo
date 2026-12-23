import type { Reach } from "../model/reach";
import type { Handoff, ValueTrace } from "../model/value-trace";
import { reachOfAny } from "./reach-of-any";

/** How far handoffs are still followed, and the functions being read. */
export interface Budget {
	depth: number;
	entered: ReadonlySet<string>;
}

export type Coverage = "always" | "conditional" | "never" | "unknown";

/** What a trace shows by itself, the functions the value is handed to left aside. */
export interface Evidence {
	/** The reach of each piece of code that does what is looked for. */
	reaches: Reach[];
	/** Whether something that may do it cannot be established. */
	unknown: boolean;
}

export type OwnEvidence = (trace: ValueTrace, budget: Budget) => Evidence;

const FOLLOWED_CALLS = 3;

const NOTHING: Evidence = { reaches: [], unknown: false };

const UNKNOWN: Evidence = { reaches: [], unknown: true };

/**
 * Whether the code of a trace does something to its value whenever it runs,
 * `own` telling what each trace shows by itself. The value is followed into
 * the functions it is handed to, three calls deep, and a function being read
 * is not entered again.
 * - `always`: it is done on every run, here or in a function that is always
 *   called.
 * - `unknown`: it may be done where the analysis cannot tell. The value
 *   escapes, a function cannot be read, the depth is spent, or what does it
 *   comes after a possible exit.
 * - `conditional`: it is done under a condition only.
 * - `never`: everything was read and nothing does it.
 *
 * `own` receives the budget left, to pass on when it follows a closure with
 * this function. The functions are read in the order of the handoffs, and
 * only until the answer is `always`.
 */
export function coverage(
	trace: ValueTrace,
	own: OwnEvidence,
	budget: Budget = { depth: FOLLOWED_CALLS, entered: new Set() }
): Coverage {
	const shown = own(trace, budget);
	const reaches = [...shown.reaches];
	let unknown = trace.escaped || shown.unknown;

	for (const handoff of trace.handoffs) {
		if (reachOfAny(reaches) === "always") {
			break;
		}

		const followed = followedEvidence(handoff, own, budget);
		reaches.push(...followed.reaches);
		unknown ||= followed.unknown;
	}

	const reach = reachOfAny(reaches);
	if (reach === "always") {
		return "always";
	}

	if (unknown || reach === "after-exit") {
		return "unknown";
	}

	if (reach === "conditional") {
		return "conditional";
	}

	return "never";
}

function followedEvidence(handoff: Handoff, own: OwnEvidence, budget: Budget): Evidence {
	if (budget.entered.has(handoff.key)) {
		return NOTHING;
	}

	if (budget.depth === 0) {
		return UNKNOWN;
	}

	const trace = handoff.read();
	if (trace === null) {
		return UNKNOWN;
	}

	const inside = coverage(trace, own, {
		depth: budget.depth - 1,
		entered: new Set([...budget.entered, handoff.key])
	});

	if (inside === "always") {
		return { reaches: [handoff.reach], unknown: false };
	}

	if (inside === "conditional") {
		return { reaches: [{ kind: "conditional" }], unknown: false };
	}

	if (inside === "unknown") {
		return UNKNOWN;
	}

	return NOTHING;
}
