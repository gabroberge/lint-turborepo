import { describe, expect, it } from "vitest";

import { hostCall } from "../testing/host-call";
import { typeText } from "../testing/type-text";
import { receiverType } from "./receiver-type";

describe(receiverType, () => {
	it("types the expression without undefined", () => {
		expect.assertions(1);

		const { callee, scope } = hostCall("{{ maybe() }}");

		expect(typeText(receiverType(callee, scope))).toBe("Store");
	});

	it("gives null for an expression of unknown type", () => {
		expect.assertions(1);

		const { callee, scope } = hostCall("{{ missing() }}");

		expect(receiverType(callee, scope)).toBeNull();
	});
});
