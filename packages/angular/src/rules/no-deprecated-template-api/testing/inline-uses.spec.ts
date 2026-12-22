import { describe, expect, it } from "vitest";

import { inlineUses } from "./inline-uses";

describe(inlineUses, { timeout: 60_000 }, () => {
	it("gives what is found in the component of the fixture project, with the text of its span", () => {
		expect.assertions(1);

		const uses = inlineUses("<p>{{ title() }}</p>", (context) => [
			{ api: context.component, reason: null, span: { end: 3, start: 0 } }
		]);

		expect(uses).toStrictEqual([["AppComponent", null, "imp"]]);
	});
});
