import ts from "typescript";
import { describe, expect, it } from "vitest";

import { sourceFrom } from "../source/source-from";
import { classDeclarationOf } from "./class-declaration-of";

describe(classDeclarationOf, () => {
	it("returns the first class declaration", () => {
		expect.assertions(1);

		const source = sourceFrom(ts, "function extra(): void {}\nclass Base { field?: number; }");

		expect(classDeclarationOf(ts, source)?.name?.text).toBe("Base");
	});

	it("is null when the source has no class declaration", () => {
		expect.assertions(1);

		expect(classDeclarationOf(ts, sourceFrom(ts, "function extra(): void {}"))).toBeNull();
	});
});
