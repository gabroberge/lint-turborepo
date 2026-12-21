import { describe, expect, it } from "vitest";

import { typeText } from "../testing/type-text";
import { hostSource } from "../testing/typed-host";
import { callReturnType } from "./call-return-type";

const { typeOf } = hostSource;

describe(callReturnType, () => {
	it.each([
		["a function", "format", "string"],
		["a signal", "title", "string"]
	])("gives what calling %s returns", (_name, declaration, expected) => {
		expect.assertions(1);

		expect(typeText(callReturnType(typeOf(declaration)))).toBe(expected);
	});

	it("gives null for a value that is not callable", () => {
		expect.assertions(1);

		expect(callReturnType(typeOf("holder"))).toBeNull();
	});
});
