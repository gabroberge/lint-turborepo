import { describe, expect, it } from "vitest";

import { importableDirective } from "../testing/importable-directive";
import { claimedAttributes } from "./claimed-attributes";

describe(claimedAttributes, () => {
	it("gives the attributes the selectors require and the inputs of the directives", () => {
		expect.assertions(1);

		const { declaration } = importableDirective("Card", "app-card");
		const applied = [
			{ declaration, inputs: ["label"], selector: "app-card" },
			{ declaration, inputs: [], selector: "[appTip]:not([appOff])" }
		];

		expect([...claimedAttributes(applied)]).toStrictEqual(["label", "appTip"]);
	});

	it("gives nothing without directives", () => {
		expect.assertions(1);

		expect(claimedAttributes([])).toStrictEqual(new Set());
	});
});
