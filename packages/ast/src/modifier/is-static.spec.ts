import ts from "typescript";
import { describe, expect, it } from "vitest";

import { classFrom } from "../class/class-from";
import { isStatic } from "./is-static";

describe(isStatic, () => {
	it.each([
		["a static field", "static field = 1;", true],
		["a static method", "static build(): void {}", true],
		["an instance field", "field = 1;", false],
		["a readonly instance field", "readonly field = 1;", false]
	])("for %s, gives %s", (_name, member, expected) => {
		expect.assertions(1);

		const [declared] = classFrom(ts, `class Dto { ${member} }`).members;

		expect(declared !== undefined && isStatic(ts, declared)).toBe(expected);
	});
});
