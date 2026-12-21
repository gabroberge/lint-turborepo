import { describe, expect, it } from "vitest";

import { hostCall } from "./host-call";
import { typeText } from "./type-text";

describe(hostCall, () => {
	const template = "{{ make().count() }} {{ format() }}";

	it.each([
		["the first call by default", undefined, "make().count()"],
		["the call at an index", 1, "make()"],
		["the call counted from the end", -1, "format()"]
	])("gives %s", (_name, index, expected) => {
		expect.assertions(1);

		const { call } = hostCall(template, index);

		expect(template.slice(call.sourceSpan.start, call.sourceSpan.end)).toBe(expected);
	});

	it("gives the callee of the call", () => {
		expect.assertions(1);

		const { call, callee } = hostCall(template);

		expect(callee).toBe(call.receiver);
	});

	it("gives the scope that types the call against Host", () => {
		expect.assertions(1);

		expect(typeText(hostCall(template).scope.componentType)).toBe("Host");
	});

	it("throws when there is no call at the index", () => {
		expect.assertions(1);

		expect(() => hostCall("<p></p>")).toThrow("No call at 0 in <p></p>");
	});
});
