import { describe, expect, it } from "vitest";

import { hostCall } from "../testing/host-call";
import { calleeText } from "./callee-text";

describe(calleeText, () => {
	it.each([
		["a name", "{{ format(1) }}", "format"],
		["a member", "{{ store.count() }}", "store.count"],
		["a safe member", "{{ maybe?.count() }}", "maybe?.count"]
	])("gives the source of %s", (_name, template, expected) => {
		expect.assertions(1);

		expect(calleeText(template, hostCall(template).call)).toBe(expected);
	});
});
