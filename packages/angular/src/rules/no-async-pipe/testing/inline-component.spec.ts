import { describe, expect, it } from "vitest";

import { inlineComponent } from "./inline-component";

describe(inlineComponent, () => {
	it("writes the template inline, in backticks", () => {
		expect.assertions(1);

		expect(inlineComponent("AsyncPipe", "{{ totals$ | async }}")).toContain(
			"	template: `{{ totals$ | async }}`\n})\nexport class AppComponent {"
		);
	});

	it("imports what gives the component its async pipe", () => {
		expect.assertions(1);

		expect(inlineComponent("LocalAsyncPipe", "")).toContain("	imports: [LocalAsyncPipe, UpperCasePipe],");
	});
});
