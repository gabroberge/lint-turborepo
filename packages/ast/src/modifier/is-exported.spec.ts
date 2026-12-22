import ts from "typescript";
import { describe, expect, it } from "vitest";

import { classFrom } from "../class/class-from";
import { isExported } from "./is-exported";

describe(isExported, () => {
	it.each([
		["an exported class", "export class Dto {}", true],
		["a default export", "export default class Dto {}", true],
		["a class that is not exported", "class Dto {}", false],
		["an abstract class that is not exported", "abstract class Dto {}", false]
	])("for %s, gives %s", (_name, code, expected) => {
		expect.assertions(1);

		expect(isExported(ts, classFrom(ts, code))).toBe(expected);
	});
});
