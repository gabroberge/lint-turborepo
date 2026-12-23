import { describe, expect, it } from "vitest";

import type { Budget, Evidence, Reach, Registration, ValueTrace } from "../../../application-bootstrap";
import { onSigterm } from "../testing/on-sigterm";
import { plainCall } from "../testing/plain-call";
import { plainClosure } from "../testing/plain-closure";
import { plainTrace } from "../testing/plain-trace";
import { shutdownEvidence } from "./shutdown-evidence";

const ALWAYS: Reach = { kind: "always" };

const CONDITIONAL: Reach = { kind: "conditional" };

const BUDGET: Budget = { depth: 3, entered: new Set() };

const NOTHING: Evidence = { reaches: [], unknown: false };

const UNKNOWN: Evidence = { reaches: [], unknown: true };

const ON_CLOSE: Registration = {
	arguments: ["close", null],
	callee: { kind: "global", members: ["on"], name: "server" },
	reach: ALWAYS
};

const CLOSES = { calls: [plainCall("close")] };

function evidence(parts: Partial<ValueTrace>): Evidence {
	return shutdownEvidence(plainTrace(parts), BUDGET);
}

describe(shutdownEvidence, () => {
	describe("when the code calls enableShutdownHooks() on the application", () => {
		it("gives the reach of each call", () => {
			expect.assertions(1);

			const found = evidence({
				calls: [
					plainCall("enableShutdownHooks", CONDITIONAL),
					plainCall("listen"),
					plainCall("enableShutdownHooks", ALWAYS)
				]
			});

			expect(found).toStrictEqual({ reaches: [CONDITIONAL, ALWAYS], unknown: false });
		});
	});

	describe("when the code closes the application outside a signal handler", () => {
		it("shows nothing", () => {
			expect.assertions(1);

			expect(evidence({ calls: [plainCall("listen"), plainCall("close")] })).toStrictEqual(NOTHING);
		});
	});

	describe("when a nested function always closes the application", () => {
		it("gives the reach of each registration for a signal", () => {
			expect.assertions(1);

			const found = evidence({ closures: [plainClosure(CLOSES, onSigterm(CONDITIONAL), onSigterm(ALWAYS))] });

			expect(found).toStrictEqual({ reaches: [CONDITIONAL, ALWAYS], unknown: false });
		});

		it("leaves out a registration that is not for a signal", () => {
			expect.assertions(1);

			const found = evidence({ closures: [plainClosure(CLOSES, ON_CLOSE, onSigterm())] });

			expect(found).toStrictEqual({ reaches: [ALWAYS], unknown: false });
		});

		it("follows a function the handler hands the application to", () => {
			expect.assertions(1);

			const handler = plainClosure(
				{ handoffs: [{ key: "stop", name: "stop", reach: ALWAYS, read: () => plainTrace(CLOSES) }] },
				onSigterm()
			);

			expect(evidence({ closures: [handler] })).toStrictEqual({ reaches: [ALWAYS], unknown: false });
		});

		it.each([
			["is registered for no signal", plainClosure(CLOSES, ON_CLOSE)],
			["is not registered", plainClosure(CLOSES)]
		])("is unknown for a function that %s", (_, closure) => {
			expect.assertions(1);

			expect(evidence({ closures: [closure] })).toStrictEqual(UNKNOWN);
		});
	});

	describe("when a nested function may close or enable where it cannot be established", () => {
		it.each([
			["closes under a condition", plainClosure({ calls: [plainCall("close", CONDITIONAL)] }, onSigterm())],
			["closes in a deeper function", plainClosure({ closures: [plainClosure(CLOSES)] }, onSigterm())],
			["lets the application escape", plainClosure({ escaped: true }, onSigterm())],
			["enables the hooks", plainClosure({ calls: [plainCall("enableShutdownHooks")] })]
		])("is unknown for a function that %s", (_, closure) => {
			expect.assertions(1);

			expect(evidence({ closures: [closure] })).toStrictEqual(UNKNOWN);
		});
	});

	describe("when a nested function neither closes nor enables", () => {
		it("shows nothing, even registered for a signal", () => {
			expect.assertions(1);

			const found = evidence({ closures: [plainClosure({ calls: [plainCall("flushLogs")] }, onSigterm())] });

			expect(found).toStrictEqual(NOTHING);
		});
	});

	describe("when the application connects a microservice", () => {
		it.each([
			["hooks are enabled on it", plainTrace({ calls: [plainCall("enableShutdownHooks")] })],
			["it escapes", plainTrace({ escaped: true })],
			[
				"it is handed to a function",
				plainTrace({ handoffs: [{ key: "setup", name: "setup", reach: ALWAYS, read: () => null }] })
			]
		])("is unknown once %s", (_, microservice) => {
			expect.assertions(1);

			const found = evidence({ calls: [plainCall("connectMicroservice", ALWAYS, microservice)] });

			expect(found).toStrictEqual(UNKNOWN);
		});

		it("shows nothing for a microservice that is only connected", () => {
			expect.assertions(1);

			expect(evidence({ calls: [plainCall("connectMicroservice")] })).toStrictEqual(NOTHING);
		});
	});
});
