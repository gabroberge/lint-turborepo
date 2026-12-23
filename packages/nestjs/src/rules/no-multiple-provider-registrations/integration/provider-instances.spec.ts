import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { runFixture } from "../../../testing/nest-runtime/run-fixture";
import { fixtureDir } from "../testing/fixture-dir";

describe("the instances Nest makes of a provider that modules provide", { timeout: 60_000 }, () => {
	const run = runFixture(join(fixtureDir, "runtime"), { compiler: "tsc", format: "esm" });

	/** What the applications printed under `label`. */
	function printed(label: string): string[] {
		const start = `${label}: `;

		return run.stdout
			.split("\n")
			.filter((line) => line.startsWith(start))
			.map((line) => line.slice(start.length));
	}

	describe("the applications of the fixture", () => {
		it("run to the end without an error", () => {
			expect.assertions(1);

			expect([run.status, run.stderr]).toStrictEqual([0, ""]);
		});
	});

	describe("when two modules provide the class", () => {
		it("instantiates it once for each module", () => {
			expect.assertions(1);

			expect(printed("provided by two modules, instances")).toStrictEqual(["2"]);
		});

		it("gives the consumers of the two modules different instances", () => {
			expect.assertions(1);

			expect(printed("provided by two modules, same instance")).toStrictEqual(["false"]);
		});
	});

	describe("when one module provides and exports the class, and the other imports that module", () => {
		it("instantiates it once", () => {
			expect.assertions(1);

			expect(printed("provided by one module that the other imports, instances")).toStrictEqual(["1"]);
		});

		it("gives the consumers of the two modules the same instance", () => {
			expect.assertions(1);

			expect(printed("provided by one module that the other imports, same instance")).toStrictEqual(["true"]);
		});
	});

	describe("when one module provides a transient class", () => {
		it("gives two consumers of that module different instances", () => {
			expect.assertions(1);

			expect(printed("transient provider of one module, same instance")).toStrictEqual(["false"]);
		});
	});
});
