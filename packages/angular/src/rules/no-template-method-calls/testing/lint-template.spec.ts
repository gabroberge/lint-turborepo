import { describe, expect, it } from "vitest";

import { lintTemplate } from "./lint-template";
import { templateFileDir } from "./template-file-dir";

describe(lintTemplate, { timeout: 30_000 }, () => {
	it("lints the code as the template file, against the components next to it", () => {
		expect.assertions(1);

		expect(lintTemplate("{{ format('') }}", `${templateFileDir}/card.html`)).toMatchObject([
			{ messageId: "methodCall", ruleId: "angular/no-template-method-calls" }
		]);
	});
});
