import { describe, expect, it } from "vitest";

import type { Reach } from "../model/reach";
import type { Handoff, ValueTrace } from "../model/value-trace";
import type { TraceSummary } from "../testing/trace-summary";
import { traceSummary } from "../testing/trace-summary";
import type { HandoffOutcome, OccurrenceReader } from "./traced-occurrences";
import { tracedOccurrences } from "./traced-occurrences";

/** A tree whose nodes are their names. */
interface NamedTree {
	call: string;
	callee: string;
	fn: string;
	node: string;
	target: string;
}

type Use = ReturnType<OccurrenceReader<NamedTree>["use"]>;

const ALWAYS: Reach = { kind: "always" };

const CONDITIONAL: Reach = { kind: "conditional" };

const EMPTY: ValueTrace<string> = { calls: [], closures: [], escaped: false, handoffs: [] };

function handoff(name: string, late: boolean): HandoffOutcome {
	const read: Handoff = { key: name, name, reach: ALWAYS, read: () => null };

	return { handoff: read, kind: "handoff", late };
}

/**
 * A reader of named nodes: `uses` says what the code does with each
 * occurrence, an occurrence without entry being unused. A node named
 * `inner…` stands in the function `callback`, one named `maybe…` is reached
 * under a condition. A value stored in `app` is read at `read`, one stored
 * elsewhere cannot be followed. The class `NestClass` comes from a Nest
 * package. A call hands its value to a function named as the call,
 * `imported…` being late, `unreadable…` an escape and `nest…` ignored.
 */
function reader(uses: Readonly<Record<string, Use>>): OccurrenceReader<NamedTree> {
	return {
		closure: (fn, inside) => ({
			registrations: [{ arguments: inside, callee: { kind: "global", members: [], name: fn }, reach: ALWAYS }],
			trace: EMPTY
		}),
		handoff: (call) => {
			if (call.startsWith("unreadable")) {
				return { kind: "escaped" };
			}

			if (call.startsWith("nest")) {
				return { kind: "ignored" };
			}

			return handoff(call, call.startsWith("imported"));
		},
		isNestClass: (callee) => callee === "NestClass",
		position: (node) => {
			if (node.startsWith("inner")) {
				return { function: "callback", kind: "closure" };
			}

			if (node.startsWith("maybe")) {
				return { kind: "reach", reach: CONDITIONAL };
			}

			return { kind: "reach", reach: ALWAYS };
		},
		result: (call) => ({
			...EMPTY,
			handoffs: [{ key: call, name: `result of ${call}`, reach: ALWAYS, read: () => null }]
		}),
		stored: (target) => {
			if (target === "app") {
				return ["read"];
			}

			return null;
		},
		use: (node) => uses[node] ?? { kind: "none" }
	};
}

/** A summary with nothing in it but `parts`. */
function summary(parts: Partial<TraceSummary>): TraceSummary {
	return { calls: [], closures: [], escaped: false, handoffs: [], ...parts };
}

/** The summary of the trace of the value at `occurrences`, used as `uses` says. */
function traced(uses: Readonly<Record<string, Use>>, ...occurrences: string[]): TraceSummary {
	return traceSummary(tracedOccurrences(reader(uses), occurrences));
}

describe(tracedOccurrences, () => {
	describe("when a method is called on the value", () => {
		it("gives the call with the reach of the occurrence", () => {
			expect.assertions(1);

			const found = traced(
				{
					first: { call: "listenCall", kind: "method", method: "listen" },
					maybeSecond: { call: "closeCall", kind: "method", method: "close" }
				},
				"first",
				"maybeSecond"
			);

			expect(found).toStrictEqual(summary({ calls: ["listen: always", "close: conditional"] }));
		});

		it("follows the call of a method that returns the value", () => {
			expect.assertions(1);

			const found = traced(
				{
					enableCall: { call: "listenCall", kind: "method", method: "listen" },
					first: { call: "enableCall", kind: "method", method: "enableShutdownHooks" }
				},
				"first"
			);

			expect(found).toStrictEqual(summary({ calls: ["enableShutdownHooks: always", "listen: always"] }));
		});

		it("does not follow the call of another method", () => {
			expect.assertions(1);

			const found = traced(
				{
					first: { call: "getCall", kind: "method", method: "getHttpServer" },
					getCall: { call: "closeCall", kind: "method", method: "close" }
				},
				"first"
			);

			expect(found).toStrictEqual(summary({ calls: ["getHttpServer: always"] }));
		});

		it("traces what the call gives through the reader", () => {
			expect.assertions(1);

			const trace = tracedOccurrences(reader({ first: { call: "getCall", kind: "method", method: "get" } }), [
				"first"
			]);

			expect(trace.calls.map((call) => traceSummary(call.result()))).toStrictEqual([
				summary({ handoffs: ["result of getCall: always"] })
			]);
		});
	});

	describe("when the value is stored", () => {
		it("follows the occurrences the reader gives for the target", () => {
			expect.assertions(1);

			const found = traced(
				{
					first: { kind: "stored", target: "app" },
					read: { call: "listenCall", kind: "method", method: "listen" }
				},
				"first"
			);

			expect(found).toStrictEqual(summary({ calls: ["listen: always"] }));
		});

		it("escapes for a target that cannot be followed", () => {
			expect.assertions(1);

			expect(traced({ first: { kind: "stored", target: "this.app" } }, "first")).toStrictEqual(
				summary({ escaped: true })
			);
		});
	});

	describe("when the value is an argument of a call", () => {
		it("lists a late handoff after the others", () => {
			expect.assertions(1);

			const found = traced(
				{
					first: { call: "importedSetup", index: 0, kind: "argument" },
					second: { call: "setup", index: 0, kind: "argument" }
				},
				"first",
				"second"
			);

			expect(found).toStrictEqual(summary({ handoffs: ["setup: always", "importedSetup: always"] }));
		});

		it("escapes for a function that cannot be looked for", () => {
			expect.assertions(1);

			const found = traced({ first: { call: "unreadableSetup", index: 0, kind: "argument" } }, "first");

			expect(found).toStrictEqual(summary({ escaped: true }));
		});

		it("gives nothing for a call that is ignored", () => {
			expect.assertions(1);

			expect(traced({ first: { call: "nestSetup", index: 0, kind: "argument" } }, "first")).toStrictEqual(
				summary({})
			);
		});
	});

	describe("when the value is an argument of new", () => {
		it("gives nothing for a class of a Nest package", () => {
			expect.assertions(1);

			expect(traced({ first: { callee: "NestClass", kind: "constructed" } }, "first")).toStrictEqual(summary({}));
		});

		it("escapes for another class", () => {
			expect.assertions(1);

			expect(traced({ first: { callee: "Gateway", kind: "constructed" } }, "first")).toStrictEqual(
				summary({ escaped: true })
			);
		});
	});

	describe("when the value is used in any other expression", () => {
		it("escapes", () => {
			expect.assertions(1);

			expect(traced({ first: { kind: "escaped" } }, "first")).toStrictEqual(summary({ escaped: true }));
		});
	});

	describe("when occurrences stand in a function of their own", () => {
		it("makes one closure of them, without reading their use", () => {
			expect.assertions(1);

			const found = traced({ innerFirst: { kind: "escaped" } }, "innerFirst", "innerSecond", "outer");

			expect(found).toStrictEqual(
				summary({
					closures: [{ registrations: ["callback(innerFirst, innerSecond): always"], trace: summary({}) }]
				})
			);
		});
	});
});
