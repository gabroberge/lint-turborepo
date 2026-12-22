import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { fixtureFile } from "../testing/module-index-fixture/fixture-file";
import { sharedWorkspace } from "./shared-workspace";

describe(sharedWorkspace, { timeout: 60_000 }, () => {
	describe("the workspace it gives", () => {
		it("is the same for every caller", () => {
			expect.assertions(1);

			expect(sharedWorkspace()).toBe(sharedWorkspace());
		});

		it("answers for a file of a project", () => {
			expect.assertions(1);

			const file = fixtureFile("apps/worker/src/worker.module.ts");
			const program = sharedWorkspace().program(file, readFileSync(file, "utf8"));

			expect(program?.getSourceFile(file)?.fileName).toBe(file);
		});
	});
});
