import { describe, expect, it } from "vitest";

import { superNode } from "./super-node";

describe(superNode, () => {
	it("builds a super node", () => {
		expect.assertions(1);

		expect(superNode()).toStrictEqual({ type: "Super" });
	});
});
