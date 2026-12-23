import { describe, expect, it } from "vitest";

import type { CalleeIdentity, Registration } from "../../../application-bootstrap";
import { isSignalRegistration } from "./is-signal-registration";

const PROCESS_ON: CalleeIdentity = { kind: "global", members: ["on"], name: "process" };

function registration(callee: CalleeIdentity, ...written: (string | null)[]): Registration {
	return { arguments: written, callee, reach: { kind: "always" } };
}

describe(isSignalRegistration, () => {
	describe("when a handler is registered on the process for a constant signal name", () => {
		it.each<[string, CalleeIdentity]>([
			["process.on", PROCESS_ON],
			["process.once", { kind: "global", members: ["once"], name: "process" }],
			[
				"the default import of node:process",
				{ kind: "import", members: ["on"], name: "default", source: "node:process" }
			],
			[
				"the default import of process",
				{ kind: "import", members: ["once"], name: "default", source: "process" }
			],
			["a named import of node:process", { kind: "import", members: [], name: "once", source: "node:process" }]
		])("accepts %s", (_, callee) => {
			expect.assertions(1);

			expect(isSignalRegistration(registration(callee, "SIGTERM", null))).toBe(true);
		});

		it.each([["SIGINT"], ["SIGUSR2"], ["SIGHUP"]])("accepts the signal %s", (signal) => {
			expect.assertions(1);

			expect(isSignalRegistration(registration(PROCESS_ON, signal, null))).toBe(true);
		});
	});

	describe("when the event is not a constant signal name", () => {
		it.each([
			["an event that is no signal", "exit"],
			["a lower-case name", "sigterm"],
			["a name the file does not show", null]
		])("refuses %s", (_, event) => {
			expect.assertions(1);

			expect(isSignalRegistration(registration(PROCESS_ON, event, null))).toBe(false);
		});

		it("refuses a call without argument", () => {
			expect.assertions(1);

			expect(isSignalRegistration(registration(PROCESS_ON))).toBe(false);
		});
	});

	describe("when the call does not register on the process", () => {
		it.each<[string, CalleeIdentity]>([
			["another global", { kind: "global", members: ["on"], name: "emitter" }],
			["another method of process", { kind: "global", members: ["emit"], name: "process" }],
			["a deeper member of process", { kind: "global", members: ["stdin", "on"], name: "process" }],
			["an import of another module", { kind: "import", members: ["on"], name: "default", source: "./process" }],
			[
				"a named import that registers nothing",
				{ kind: "import", members: [], name: "exit", source: "node:process" }
			],
			["an unknown callee", { kind: "unknown" }]
		])("refuses %s", (_, callee) => {
			expect.assertions(1);

			expect(isSignalRegistration(registration(callee, "SIGTERM", null))).toBe(false);
		});
	});
});
