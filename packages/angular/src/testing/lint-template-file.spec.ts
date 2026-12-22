import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { noTemplateMethodCallsRule } from "../rules/no-template-method-calls/no-template-method-calls";
import { lintTemplateFile } from "./lint-template-file";

const CARD = fileURLToPath(new URL("../../fixtures/workspace/app/card.html", import.meta.url));

describe(lintTemplateFile, { timeout: 60_000 }, () => {
	it("lints the code as the template file, against its components on disk, with the rule alone", () => {
		expect.assertions(1);

		expect(lintTemplateFile(noTemplateMethodCallsRule, "{{ format('') }}", CARD)).toMatchObject([
			{ messageId: "methodCall", ruleId: "angular/no-template-method-calls", severity: 2 }
		]);
	});

	it("gives no message for code the rule accepts", () => {
		expect.assertions(1);

		expect(lintTemplateFile(noTemplateMethodCallsRule, "{{ title() }}", CARD)).toStrictEqual([]);
	});
});
