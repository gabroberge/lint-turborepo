import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { runFixture } from "../../../testing/nest-runtime/run-fixture";
import { fixtureDir } from "../testing/fixture-dir";

const INVALID_CONTROLLER =
	'An invalid controller has been detected. "PlainController" does not have the @Controller() decorator but it is being listed in the "controllers" array of some module.';

describe("what Nest passes to the constructor of a class it instantiates", { timeout: 60_000 }, () => {
	const run = runFixture(join(fixtureDir, "runtime"), { compiler: "tsc", format: "esm" });

	/** The lines the applications printed that start with one of `starts`, in order. */
	function printed(...starts: string[]): string[] {
		return run.stdout.split("\n").filter((line) => starts.some((start) => line.startsWith(start)));
	}

	describe("the applications of the fixture", () => {
		it("start and stop without an error", () => {
			expect.assertions(1);

			expect([run.status, run.stderr]).toStrictEqual([0, ""]);
		});
	});

	describe("when a provider has no decorator", () => {
		it("gets undefined for its parameter", () => {
			expect.assertions(1);

			expect(printed("PlainProvider")).toStrictEqual(["PlainProvider: undefined"]);
		});

		it("gets every dependency once one parameter has @Inject()", () => {
			expect.assertions(1);

			expect(printed("OneInjectProvider")).toStrictEqual(["OneInjectProvider: dep, clock"]);
		});
	});

	describe("when a provider without a decorator extends a decorated class", () => {
		it("gets the dependency of the base class without a constructor of its own", () => {
			expect.assertions(1);

			expect(printed("InheritingProvider")).toStrictEqual(["InheritingProvider: dep"]);
		});

		it("gets the dependency of the base class with a constructor of its own", () => {
			expect.assertions(1);

			expect(printed("OwnConstructorProvider")).toStrictEqual(["OwnConstructorProvider: dep"]);
		});

		it("gets the dependencies of the base class in the place of the parameters of a different constructor", () => {
			expect.assertions(1);

			expect(printed("DifferentConstructorProvider")).toStrictEqual([
				"DifferentConstructorProvider: dep, undefined"
			]);
		});
	});

	describe("when a class listed in controllers has no decorator", () => {
		it("gets undefined for its parameter in an application context", () => {
			expect.assertions(1);

			expect(printed("PlainController in an application context")).toStrictEqual([
				"PlainController in an application context: undefined"
			]);
		});

		it("stops an HTTP application at startup", () => {
			expect.assertions(1);

			expect(printed("PlainController in an HTTP application")).toStrictEqual([
				`PlainController in an HTTP application: ${INVALID_CONTROLLER}`
			]);
		});
	});

	describe("when a guard passed to @UseGuards() has no decorator", () => {
		it("gets undefined for its parameter, and the route answers", () => {
			expect.assertions(1);

			expect(printed("PlainGuard", "guard")).toStrictEqual(["PlainGuard: undefined", "guard: 200"]);
		});
	});

	describe("when a pipe passed to @UsePipes() has no decorator", () => {
		it("gets undefined for its parameter, and the route answers", () => {
			expect.assertions(1);

			expect(printed("PlainPipe", "pipe")).toStrictEqual(["PlainPipe: undefined", "pipe?value=text: 200"]);
		});
	});

	describe("when an interceptor passed to @UseInterceptors() has no decorator", () => {
		it("gets undefined for its parameter, and the route answers", () => {
			expect.assertions(1);

			expect(printed("PlainInterceptor", "interceptor")).toStrictEqual([
				"PlainInterceptor: undefined",
				"interceptor: 200"
			]);
		});
	});

	describe("when a filter passed to @UseFilters() has no decorator", () => {
		it("gets undefined for its parameter, and handles the error of the route", () => {
			expect.assertions(1);

			expect(printed("PlainFilter", "filter")).toStrictEqual(["PlainFilter: undefined", "filter: 500"]);
		});
	});
});
