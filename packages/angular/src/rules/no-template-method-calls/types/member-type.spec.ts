import { describe, expect, it } from "vitest";

import { typeText } from "../testing/type-text";
import { hostSource } from "../testing/typed-host";
import { memberType } from "./member-type";

const { checker, typeOf } = hostSource;
const host = typeOf("Host");

describe(memberType, () => {
	it.each([
		["a field", "store", "Store"],
		["a method", "format", "() => string"]
	])("types %s", (_name, name, expected) => {
		expect.assertions(1);

		expect(typeText(memberType(checker, host, name))).toBe(expected);
	});

	it("gives null for a name the type does not have", () => {
		expect.assertions(1);

		expect(memberType(checker, host, "missing")).toBeNull();
	});
});
