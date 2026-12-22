import { describe, expect, it } from "vitest";

import { projectClass } from "../testing/project-class";
import type { FixtureProject } from "../testing/project-file";
import { mayBeLibraryExport } from "./may-be-library-export";

/** Whether the class `name` of the file at `path` of the fixture `project` may be a library export. */
function libraryExport(project: FixtureProject, path: string, name: string): boolean {
	const found = projectClass(project, path, name);

	return mayBeLibraryExport(found.reader, found.name);
}

describe(mayBeLibraryExport, { timeout: 60_000 }, () => {
	describe("a class of a package whose entry point is a source file", () => {
		it("may be one when the entry point re-exports its file", () => {
			expect.assertions(1);

			expect(libraryExport("monorepo", "packages/billing/src/tax.service.ts", "TaxService")).toBe(true);
		});

		it("is none when the entry point does not export it", () => {
			expect.assertions(1);

			expect(libraryExport("monorepo", "packages/billing/src/ledger.service.ts", "LedgerService")).toBe(false);
		});
	});

	describe("a class of a package whose entry point is compiled", () => {
		it("may be one when the source of the entry point re-exports its file", () => {
			expect.assertions(1);

			expect(libraryExport("monorepo", "packages/audit/src/audit.service.ts", "AuditService")).toBe(true);
		});

		it("is none when that source does not export it", () => {
			expect.assertions(1);

			expect(libraryExport("monorepo", "packages/audit/src/trail.service.ts", "TrailService")).toBe(false);
		});
	});

	describe("a class of a package that declares no entry point", () => {
		it("is none", () => {
			expect.assertions(1);

			expect(libraryExport("monorepo", "apps/api/src/orphan.service.ts", "OrphanService")).toBe(false);
		});
	});
});
