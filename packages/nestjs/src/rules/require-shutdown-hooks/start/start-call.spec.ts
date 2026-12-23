import type { Ranged } from "@gabroberge/oxlint-estree";
import { describe, expect, it } from "vitest";

import type { MethodCall, ValueTrace } from "../../../application-bootstrap";
import { startCall } from "./start-call";

const EMPTY: ValueTrace<Ranged> = { calls: [], closures: [], escaped: false, handoffs: [] };

/** A call of `method` that starts at `start`. */
function call(method: string, start: number): MethodCall<Ranged> {
	return { method, node: { range: [start, start + 1] }, reach: { kind: "always" }, result: () => EMPTY };
}

describe(startCall, () => {
	describe("when calls make the application listen", () => {
		it.each([["listen"], ["startAllMicroservices"]])("gives a call of %s", (method) => {
			expect.assertions(1);

			expect(startCall([call("init", 10), call(method, 20)])).toStrictEqual({ range: [20, 21] });
		});

		it("gives the first one in source order, whatever the order of the calls", () => {
			expect.assertions(1);

			const found = startCall([call("listen", 40), call("startAllMicroservices", 30), call("listen", 50)]);

			expect(found).toStrictEqual({ range: [30, 31] });
		});
	});

	describe("when no call makes the application listen", () => {
		it("gives null", () => {
			expect.assertions(1);

			expect(startCall([call("init", 10), call("close", 20)])).toBeNull();
		});
	});
});
