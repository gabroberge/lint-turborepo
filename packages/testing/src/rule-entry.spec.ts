import { describe, expect, it } from "vitest";

import { ruleEntry } from "./rule-entry";

describe(ruleEntry, () => {
	it("is the severity alone without options", () => {
		expect.assertions(1);

		expect(ruleEntry(undefined)).toBe("error");
	});

	it("puts the options after the severity", () => {
		expect.assertions(1);

		expect(ruleEntry([{ methodOrder: ["Get"] }])).toStrictEqual(["error", { methodOrder: ["Get"] }]);
	});
});
