import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { runFixture } from "../../../testing/nest-runtime/run-fixture";
import { fixtureDir } from "../testing/fixture-dir";

describe("what Nest does with a class no module registers", { timeout: 60_000 }, () => {
	const run = runFixture(join(fixtureDir, "runtime"), { compiler: "tsc", format: "esm" });

	/** The lines the applications printed that start with `start`, in order. */
	function printed(start: string): string[] {
		return run.stdout.split("\n").filter((line) => line.startsWith(start));
	}

	describe("the applications of the fixture", () => {
		it("run to the end without an error", () => {
			expect.assertions(1);

			expect([run.status, run.stderr]).toStrictEqual([0, ""]);
		});
	});

	describe("when a provider depends on an injectable no module provides", () => {
		it("stops the application at startup", () => {
			expect.assertions(1);

			expect(printed("startup")).toStrictEqual([
				expect.stringContaining("startup: Nest can't resolve dependencies of the ReportsFacade (?)")
			]);
		});
	});

	describe("when no module lists a controller", () => {
		it("answers 404 on its route", () => {
			expect.assertions(1);

			expect(printed("unlisted")).toStrictEqual(["unlisted: 404"]);
		});

		it("answers on the route of a listed controller", () => {
			expect.assertions(1);

			expect(printed("listed")).toStrictEqual(["listed: 200"]);
		});
	});
});
