import { describe, expect, it } from "vitest";

import type { Reach } from "../model/reach";
import type { Handoff, ValueTrace } from "../model/value-trace";
import type { Evidence } from "./coverage";
import { coverage } from "./coverage";

const ALWAYS: Reach = { kind: "always" };
const CONDITIONAL: Reach = { kind: "conditional" };
const AFTER_EXIT: Reach = { kind: "after-exit" };

const METHOD = "enableShutdownHooks";

function callsOf(trace: ValueTrace): Evidence {
	return { reaches: trace.calls.map((call) => call.reach), unknown: false };
}

/** A chain of `length` functions, each handing the value to the next, the last one calling the method. */
function chain(length: number): ValueTrace {
	if (length === 0) {
		return traceOf([ALWAYS]);
	}

	return traceOf([], [handoff(`step${length}`, ALWAYS, chain(length - 1))]);
}

function handoff(name: string, reach: Reach, trace: ValueTrace | null): Handoff {
	return { key: name, name, reach, read: () => trace };
}

/** A trace whose code calls the looked-for method once per reach of `calls`. */
function traceOf(calls: readonly Reach[], handoffs: Handoff[] = [], escaped = false): ValueTrace {
	return {
		calls: calls.map((reach) => ({ method: METHOD, node: null, reach, result: () => traceOf([]) })),
		closures: [],
		escaped,
		handoffs
	};
}

describe(coverage, () => {
	describe("when the trace itself shows what is looked for", () => {
		it.each([
			["always", [ALWAYS], "always"],
			["under a condition", [CONDITIONAL], "conditional"],
			["after a possible exit", [AFTER_EXIT], "unknown"],
			["nowhere", [], "never"]
		] as const)("is %s", (_, calls, expected) => {
			expect.assertions(1);

			expect(coverage(traceOf(calls), callsOf)).toBe(expected);
		});

		it("does not read the functions the value is handed to once it is always done", () => {
			expect.assertions(1);

			const read: string[] = [];
			const unread: Handoff = {
				key: "setup",
				name: "setup",
				reach: ALWAYS,
				read: () => {
					read.push("setup");

					return null;
				}
			};

			coverage(traceOf([ALWAYS], [unread]), callsOf);

			expect(read).toStrictEqual([]);
		});
	});

	describe("when the value escapes", () => {
		it("is unknown when nothing is shown", () => {
			expect.assertions(1);

			expect(coverage(traceOf([], [], true), callsOf)).toBe("unknown");
		});

		it("is unknown rather than conditional", () => {
			expect.assertions(1);

			expect(coverage(traceOf([CONDITIONAL], [], true), callsOf)).toBe("unknown");
		});

		it("is still always done when the trace shows it", () => {
			expect.assertions(1);

			expect(coverage(traceOf([ALWAYS], [], true), callsOf)).toBe("always");
		});
	});

	describe("when the trace itself reports something it cannot establish", () => {
		it("is unknown", () => {
			expect.assertions(1);

			expect(coverage(traceOf([]), () => ({ reaches: [], unknown: true }))).toBe("unknown");
		});
	});

	describe("when the value is handed to a function", () => {
		it.each([
			["always done in a function always called", ALWAYS, [ALWAYS], "always"],
			["conditional in a function called under a condition", CONDITIONAL, [ALWAYS], "conditional"],
			["conditional when the function does it under a condition", ALWAYS, [CONDITIONAL], "conditional"],
			["unknown when the function is called after a possible exit", AFTER_EXIT, [ALWAYS], "unknown"],
			["never done when the function is read and does not do it", ALWAYS, [], "never"]
		] as const)("is %s", (_, reach, calls, expected) => {
			expect.assertions(1);

			expect(coverage(traceOf([], [handoff("setup", reach, traceOf(calls))]), callsOf)).toBe(expected);
		});

		it("is unknown when the function cannot be read", () => {
			expect.assertions(1);

			expect(coverage(traceOf([], [handoff("setup", ALWAYS, null)]), callsOf)).toBe("unknown");
		});

		it("is unknown when the value escapes from the function", () => {
			expect.assertions(1);

			expect(coverage(traceOf([], [handoff("setup", ALWAYS, traceOf([], [], true))]), callsOf)).toBe("unknown");
		});

		it("is always done when two functions called in the two branches of a chain do it", () => {
			expect.assertions(1);

			const trace = traceOf(
				[],
				[
					handoff("first", { count: 2, index: 0, kind: "branch", statement: 10 }, traceOf([ALWAYS])),
					handoff("second", { count: 2, index: 1, kind: "branch", statement: 10 }, traceOf([ALWAYS]))
				]
			);

			expect(coverage(trace, callsOf)).toBe("always");
		});

		it("stops reading functions once one always does it", () => {
			expect.assertions(1);

			const read: string[] = [];
			const later: Handoff = {
				key: "later",
				name: "later",
				reach: ALWAYS,
				read: () => {
					read.push("later");

					return null;
				}
			};

			coverage(traceOf([], [handoff("setup", ALWAYS, traceOf([ALWAYS])), later]), callsOf);

			expect(read).toStrictEqual([]);
		});
	});

	describe("when functions hand the value to one another", () => {
		it("follows three calls", () => {
			expect.assertions(1);

			expect(coverage(chain(3), callsOf)).toBe("always");
		});

		it("is unknown beyond three calls", () => {
			expect.assertions(1);

			expect(coverage(chain(4), callsOf)).toBe("unknown");
		});

		it("does not enter again a function that hands the value to itself", () => {
			expect.assertions(1);

			const recursive: ValueTrace = traceOf([]);
			recursive.handoffs.push(handoff("setup", ALWAYS, recursive));

			expect(coverage(traceOf([], [handoff("setup", ALWAYS, recursive)]), callsOf)).toBe("never");
		});
	});
});
