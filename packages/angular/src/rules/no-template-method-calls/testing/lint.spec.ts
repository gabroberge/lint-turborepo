import { describe, expect, it } from "vitest";

import { inlineComponent } from "./inline-component";
import { lint } from "./lint";

describe(lint, { timeout: 60_000 }, () => {
	it("lints the code as the component file of the fixture project, with the rule alone", () => {
		expect.assertions(1);

		expect(lint(inlineComponent("{{ isValid() }}")).messages).toMatchObject([
			{ messageId: "methodCall", ruleId: "angular/no-template-method-calls" }
		]);
	});

	it("gives no message for code the rule accepts", () => {
		expect.assertions(1);

		expect(lint(inlineComponent("{{ title() }}")).messages).toStrictEqual([]);
	});
});
