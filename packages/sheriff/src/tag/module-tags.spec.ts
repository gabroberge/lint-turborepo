import { describe, expect, it } from "vitest";

import { moduleTags } from "./module-tags";

describe(moduleTags, () => {
	it("returns the configured tags with their placeholders replaced", () => {
		expect.assertions(1);

		expect(
			moduleTags(
				["domain:<domain>", "type:feature"],
				{ domain: "billing" },
				{ segment: "pay" },
				"/root/src/billing/pay"
			)
		).toStrictEqual(["domain:billing", "type:feature"]);
	});
});
