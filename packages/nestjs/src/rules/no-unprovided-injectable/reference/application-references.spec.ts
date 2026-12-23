import { basename } from "node:path";
import { describe, expect, it } from "vitest";

import { projectClass } from "../testing/project-class";
import { applicationReferences } from "./application-references";

/** The file of each reference to the class `name` of `reported.ts` in the fixture project. */
function referencingFiles(name: string): string[] {
	const found = projectClass("project", "src/reported.ts", name);

	return applicationReferences(found.reader, found.name).map((reference) =>
		basename(reference.getSourceFile().fileName)
	);
}

describe(applicationReferences, { timeout: 60_000 }, () => {
	describe("a class another file of the project names", () => {
		it("is referenced by the import and by the use", () => {
			expect.assertions(1);

			expect(referencingFiles("ReportsService")).toStrictEqual(["consumers.ts", "consumers.ts"]);
		});
	});

	describe("a class its own file names outside its declaration", () => {
		it("is referenced there", () => {
			expect.assertions(1);

			expect(referencingFiles("Helper")).toStrictEqual(["reported.ts"]);
		});
	});

	describe("a class only a file that imports @nestjs/testing names", () => {
		it("has no reference", () => {
			expect.assertions(1);

			expect(referencingFiles("TestedService")).toStrictEqual([]);
		});
	});

	describe("a class nothing names", () => {
		it("has no reference", () => {
			expect.assertions(1);

			expect(referencingFiles("OrphanGuard")).toStrictEqual([]);
		});
	});
});
