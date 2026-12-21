import { describe, expect, it } from "vitest";

import { stringLiteral } from "./string-literal";
import { withRange } from "./with-range";

describe(withRange, () => {
	it("gives the node its range", () => {
		expect.assertions(1);

		expect(withRange(stringLiteral("a"), 4, 7)).toStrictEqual({ range: [4, 7], type: "Literal", value: "a" });
	});

	it("leaves the node it is given unchanged", () => {
		expect.assertions(1);

		const node = stringLiteral("a");
		withRange(node, 4, 7);

		expect(node).toStrictEqual({ type: "Literal", value: "a" });
	});
});
