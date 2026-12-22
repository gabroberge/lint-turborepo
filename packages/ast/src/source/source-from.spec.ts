import ts from "typescript";
import { describe, expect, it } from "vitest";

import { sourceFrom } from "./source-from";

describe(sourceFrom, () => {
	it("parses the snippet as a TypeScript source file", () => {
		expect.assertions(2);

		const source = sourceFrom(ts, "class Base { field?: number; }");

		expect(source.fileName).toBe("fixture.ts");
		expect(source.text).toBe("class Base { field?: number; }");
	});

	it("links each node to its parent", () => {
		expect.assertions(1);

		const source = sourceFrom(ts, "class Base {}");

		expect(source.statements[0]?.parent).toBe(source);
	});
});
