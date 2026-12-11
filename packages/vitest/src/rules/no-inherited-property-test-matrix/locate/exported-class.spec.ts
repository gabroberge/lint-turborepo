import path from "node:path";
import type { SourceFile } from "typescript";
import { createSourceFile, ScriptKind, ScriptTarget } from "typescript";
import { describe, expect, it } from "vitest";

import { exportedClass } from "./exported-class";

const fixtureDir = path.join(import.meta.dirname, "../fixtures");

function exportedClassName(code: string, exportName: string): string | null {
	return exportedClass(moduleBesideFixtures(code), exportName, new Set())?.displayName ?? null;
}

/** A module placed beside the fixtures, so that its relative imports resolve to them. */
function moduleBesideFixtures(code: string): SourceFile {
	return createSourceFile(path.join(fixtureDir, "module.ts"), code, ScriptTarget.Latest, true, ScriptKind.TS);
}

describe(exportedClass, () => {
	it("should resolve an exported class declaration", () => {
		expect.assertions(1);

		expect(exportedClassName("export class BaseDto {}", "BaseDto")).toBe("BaseDto");
	});

	it("should resolve an exported const class expression", () => {
		expect.assertions(1);

		expect(exportedClassName("export const BaseDto = class {};", "BaseDto")).toBe("BaseDto");
	});

	it("should follow a named re-export", () => {
		expect.assertions(1);

		expect(exportedClassName('export { RootDto as BaseDto } from "./root.dto";', "BaseDto")).toBe("RootDto");
	});

	it("should not resolve an exported let binding, which can be reassigned", () => {
		expect.assertions(1);

		expect(exportedClassName("export let BaseDto = class {};", "BaseDto")).toBeNull();
	});

	it("should stop at an exported binding that is not a class", () => {
		expect.assertions(1);

		const code = ["export const BaseDto = createDto();", 'export { RootDto as BaseDto } from "./root.dto";'].join(
			"\n"
		);

		expect(exportedClassName(code, "BaseDto")).toBeNull();
	});
});
