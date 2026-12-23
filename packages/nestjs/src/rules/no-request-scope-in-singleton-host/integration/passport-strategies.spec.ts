import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { runFixture } from "../../../testing/nest-runtime/run-fixture";
import { fixtureDir } from "../testing/fixture-dir";

const REGISTERED = "status 200, constructed 1";
const ABSENT = "status 500, constructed 0";

describe("what Nest and Passport do with a strategy, by its scope", { timeout: 60_000 }, () => {
	const run = runFixture(join(fixtureDir, "passport"), { compiler: "tsc", format: "esm" });

	/** What the application printed for the route guarded by the strategy `name`. */
	function printed(name: string): string[] {
		const start = `${name}: `;

		return run.stdout
			.split("\n")
			.filter((line) => line.startsWith(start))
			.map((line) => line.slice(start.length));
	}

	describe("the application of the fixture", () => {
		it("runs to the end without an error", () => {
			expect.assertions(1);

			expect([run.status, run.stderr]).toStrictEqual([0, ""]);
		});
	});

	describe("a strategy in the default scope", () => {
		it("is instantiated once and authenticates the request", () => {
			expect.assertions(1);

			expect(printed("singleton")).toStrictEqual([REGISTERED]);
		});

		it("authenticates when it resolves a request-scoped provider with ModuleRef inside validate()", () => {
			expect.assertions(1);

			expect(printed("module-ref")).toStrictEqual([REGISTERED]);
		});
	});

	describe("a strategy that declares the request scope", () => {
		it.each([
			["without durable", "scoped"],
			["with durable", "durable"]
		])("is never instantiated, and the request fails, %s", (_, name) => {
			expect.assertions(1);

			expect(printed(name)).toStrictEqual([ABSENT]);
		});

		it("fails the request the way a strategy that was never declared does", () => {
			expect.assertions(1);

			expect(printed("unregistered")).toStrictEqual(printed("scoped"));
		});
	});

	describe("a strategy in the default scope that injects what is request-scoped", () => {
		it.each([
			["a request-scoped class", "injects-scoped"],
			["a class that injects a request-scoped class", "injects-nested"],
			["a durable request-scoped class", "injects-durable"],
			["the REQUEST token", "injects-request"]
		])("is never instantiated, and the request fails, for %s", (_, name) => {
			expect.assertions(1);

			expect(printed(name)).toStrictEqual([ABSENT]);
		});
	});

	describe("a strategy that injects a request-scoped class a provider object replaces", () => {
		it("is instantiated once and authenticates the request", () => {
			expect.assertions(1);

			expect(printed("replaced")).toStrictEqual([REGISTERED]);
		});
	});
});
