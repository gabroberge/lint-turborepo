import { describe, expect, it } from "vitest";

import { stateSource } from "./state-source";

describe(stateSource, () => {
	it.each([
		["a signal", "title", "WritableSignal<string>"],
		["a function", "format", "(value: number) => string"],
		["an untyped value", "anything", "any"]
	])("declares %s", (_name, declaration, type) => {
		expect.assertions(1);

		expect(stateSource().checker.typeToString(stateSource().typeOf(declaration))).toBe(type);
	});
});
