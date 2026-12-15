import type { Linter } from "eslint";
import { describe, expect, it } from "vitest";

import { lineMessages } from "./line-messages";

const message: Linter.LintMessage = {
	column: 3,
	endColumn: 9,
	endLine: 2,
	line: 2,
	message: "Unexpected value.",
	ruleId: "test/rule",
	severity: 2
};

describe(lineMessages, () => {
	it("keeps only the line and the text of each message", () => {
		expect.assertions(1);

		expect(lineMessages([message, { ...message, line: 4, message: "Other value." }])).toStrictEqual([
			{ line: 2, message: "Unexpected value." },
			{ line: 4, message: "Other value." }
		]);
	});
});
