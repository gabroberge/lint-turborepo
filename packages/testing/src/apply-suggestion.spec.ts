import type { Linter } from "eslint";
import { describe, expect, it } from "vitest";

import { applySuggestion } from "./apply-suggestion";

const bareMessage: Linter.LintMessage = {
	column: 1,
	line: 1,
	message: "reported",
	ruleId: "test/rule",
	severity: 2
};

function message(suggestions: Linter.LintSuggestion[]): Linter.LintMessage {
	return { ...bareMessage, suggestions };
}

function suggestion(range: [number, number], text: string): Linter.LintSuggestion {
	return { desc: "suggested", fix: { range, text } };
}

describe(applySuggestion, () => {
	describe("when the message offers suggestions", () => {
		it("replaces the range of the suggestion with its text", () => {
			expect.assertions(1);

			const fixed = applySuggestion("import type { A };", message([suggestion([7, 12], "")]));

			expect(fixed).toBe("import { A };");
		});

		it("applies the first of several", () => {
			expect.assertions(1);

			const fixed = applySuggestion("a + b", message([suggestion([0, 1], "x"), suggestion([4, 5], "y")]));

			expect(fixed).toBe("x + b");
		});
	});

	describe("when the message offers no suggestion", () => {
		it.each([
			["no list", bareMessage],
			["an empty list", message([])]
		])("throws for %s", (_, reported) => {
			expect.assertions(1);

			expect(() => applySuggestion("a", reported)).toThrow("the message offers no suggestion");
		});
	});
});
