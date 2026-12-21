import { describe, expect, it } from "vitest";

import { hostSource } from "./typed-host";

describe("hostSource", () => {
	it.each([
		["the Host component", "Host", "Host"],
		["a signal", "title", "WritableSignal<string>"],
		["a function", "format", "(value: number) => string"]
	])("declares %s", (_name, declaration, type) => {
		expect.assertions(1);

		expect(hostSource.checker.typeToString(hostSource.typeOf(declaration))).toBe(type);
	});
});
