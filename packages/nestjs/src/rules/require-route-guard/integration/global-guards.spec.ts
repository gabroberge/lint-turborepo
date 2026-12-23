import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { runFixture } from "../../../testing/nest-runtime/run-fixture";
import { fixtureDir } from "../testing/fixture-dir";

describe("global guards of an application", { timeout: 60_000 }, () => {
	const run = runFixture(join(fixtureDir, "global"), { compiler: "tsc", format: "esm" });

	/** The status of the response the applications printed under `label`. */
	function status(label: string): string[] {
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

	describe("when a module provides APP_GUARD and the guard refuses every request", () => {
		it.each([
			[
				"two modules below the root, for a route of a module that does not import it",
				"APP_GUARD two modules below the root"
			],
			["with useValue", "APP_GUARD with useValue"],
			["with useFactory", "APP_GUARD with useFactory"],
			["with useExisting", "APP_GUARD with useExisting"],
			[
				"in the object a static method returns, the method being called",
				"APP_GUARD in a dynamic module, static method called"
			]
		])("refuses the route when it is provided %s", (_, label) => {
			expect.assertions(1);

			expect(status(label)).toStrictEqual(["403"]);
		});

		it("serves the route when the module of that static method is imported by name", () => {
			expect.assertions(1);

			expect(status("APP_GUARD in a dynamic module, imported by name")).toStrictEqual(["200"]);
		});
	});

	describe("when useGlobalGuards() is called on the application", () => {
		it("refuses the route with a guard registered in an imported setup function", () => {
			expect.assertions(1);

			expect(status("useGlobalGuards() in an imported setup function")).toStrictEqual(["403"]);
		});

		it("serves the route when it is called without a guard", () => {
			expect.assertions(1);

			expect(status("useGlobalGuards() without a guard")).toStrictEqual(["200"]);
		});
	});

	describe("when two applications of one process share a module", () => {
		it("refuses the shared route in the application that provides APP_GUARD", () => {
			expect.assertions(1);

			expect(status("shared module, application with APP_GUARD")).toStrictEqual(["403"]);
		});

		it("serves it in the application that does not", () => {
			expect.assertions(1);

			expect(status("shared module, application without")).toStrictEqual(["200"]);
		});
	});

	describe("when nothing guards the application", () => {
		it("serves the route", () => {
			expect.assertions(1);

			expect(status("no global guard")).toStrictEqual(["200"]);
		});
	});

	describe("when a class of another file that the controller extends has the guard", () => {
		it("refuses the route", () => {
			expect.assertions(1);

			expect(status("guard on a base class of another file")).toStrictEqual(["403"]);
		});
	});
});
