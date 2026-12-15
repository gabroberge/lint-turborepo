import { describe, expect, it } from "vitest";

import { tagValues } from "./tag-values";

describe(tagValues, () => {
	const context = { segment: "billing" };

	it("puts a single tag in a list", () => {
		expect.assertions(1);

		expect(tagValues("domain", {}, context)).toStrictEqual(["domain"]);
	});

	it("keeps a list of tags", () => {
		expect.assertions(1);

		expect(tagValues(["domain", "type:feature"], {}, context)).toStrictEqual(["domain", "type:feature"]);
	});

	it("calls a tag function with the placeholders and the matched segment", () => {
		expect.assertions(1);

		expect(
			tagValues(
				({ domain = "" }, { segment }) => [`domain:${domain}`, `segment:${segment}`],
				{ domain: "billing" },
				context
			)
		).toStrictEqual(["domain:billing", "segment:billing"]);
	});
});
