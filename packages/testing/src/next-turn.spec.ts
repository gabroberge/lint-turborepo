import { setImmediate } from "node:timers";
import { describe, expect, it } from "vitest";

import { nextTurn } from "./next-turn";

describe(nextTurn, () => {
	it("resolves after the callbacks the current turn scheduled with setImmediate", async () => {
		expect.assertions(1);

		const calls: string[] = [];

		setImmediate(() => {
			calls.push("immediate");
		});

		await nextTurn();

		expect(calls).toStrictEqual(["immediate"]);
	});
});
