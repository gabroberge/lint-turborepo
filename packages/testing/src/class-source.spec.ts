import { describe, expect, it } from "vitest";

import { classSource } from "./class-source";

describe(classSource, () => {
	it("indents each member line in an exported class", () => {
		expect.assertions(1);

		expect(classSource("a = 1;", "\tb = 2;")).toBe("export class Example {\n\ta = 1;\n\t\tb = 2;\n}\n");
	});

	it("keeps an empty row as a blank line", () => {
		expect.assertions(1);

		expect(classSource("a = 1;", "", "b = 2;")).toBe("export class Example {\n\ta = 1;\n\n\tb = 2;\n}\n");
	});
});
