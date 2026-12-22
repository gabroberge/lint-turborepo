import { describe, expect, it } from "vitest";

import { noUnnecessaryTemplateTypeAssertionRule } from "../rules/no-unnecessary-template-type-assertion/no-unnecessary-template-type-assertion";
import { assertionFixtureDir } from "../rules/no-unnecessary-template-type-assertion/testing/fixture-dir";
import { lintTemplateFileResult } from "./lint-template-file-result";

const PANEL = `${assertionFixtureDir}/panel.html`;

describe(lintTemplateFileResult, { timeout: 60_000 }, () => {
	it("gives the messages of the rule for the code", () => {
		expect.assertions(1);

		expect(
			lintTemplateFileResult(noUnnecessaryTemplateTypeAssertionRule, "{{ title! }}", PANEL).messages
		).toMatchObject([{ messageId: "unnecessary" }]);
	});

	it("gives the code with the fixes applied", () => {
		expect.assertions(1);

		expect(lintTemplateFileResult(noUnnecessaryTemplateTypeAssertionRule, "{{ title! }}", PANEL).output).toBe(
			"{{ title }}"
		);
	});
});
