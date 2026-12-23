import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { runFixture } from "../../../testing/nest-runtime/run-fixture";
import { fixtureDir } from "../testing/fixture-dir";

/** The error Nest throws for the class `name`, listed in `controllers` without `@Controller()`. */
function invalidController(name: string): string {
	return `An invalid controller has been detected. "${name}" does not have the @Controller() decorator but it is being listed in the "controllers" array of some module.`;
}

/** The first line of the error Nest throws for the class `name` under `decorator`, listed in `imports`, which sends it to `array`. */
function refusedImport(name: string, decorator: string, array: string): string {
	return `"${name}" is decorated with @${decorator}() and cannot appear in the "imports" array of a module. Please move "${name}" to the "${array}" array of the importing module instead.`;
}

describe("what Nest does with a class listed in an array that takes another kind", { timeout: 60_000 }, () => {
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

	describe("when imports lists a class that is not a module", () => {
		it("stops at startup for a provider", () => {
			expect.assertions(1);

			expect(printed("provider in imports")).toStrictEqual([
				refusedImport("UsersService", "Injectable", "providers")
			]);
		});

		it("stops at startup for a controller", () => {
			expect.assertions(1);

			expect(printed("controller in imports")).toStrictEqual([
				refusedImport("UsersController", "Controller", "controllers")
			]);
		});

		it("stops at startup for a controller that is a provider too, as for a provider", () => {
			expect.assertions(1);

			expect(printed("controller and provider in imports")).toStrictEqual([
				refusedImport("HybridController", "Injectable", "providers")
			]);
		});

		it("stops at startup for a module that is a provider too", () => {
			expect.assertions(1);

			expect(printed("module and provider in imports")).toStrictEqual([
				refusedImport("InjectableModule", "Injectable", "providers")
			]);
		});

		it("stops at startup for a module that is a controller too", () => {
			expect.assertions(1);

			expect(printed("module and controller in imports")).toStrictEqual([
				refusedImport("ControllerModule", "Controller", "controllers")
			]);
		});
	});

	describe("when providers lists a module", () => {
		it("starts", () => {
			expect.assertions(1);

			expect(printed("module in providers")).toStrictEqual(["starts"]);
		});

		it("instantiates the module as a provider", () => {
			expect.assertions(1);

			expect(printed("module in providers, the module is a provider instance")).toStrictEqual(["true"]);
		});

		it("does not register the provider the module declares", () => {
			expect.assertions(1);

			expect(printed("module in providers, the provider of the module")).toStrictEqual([
				expect.stringContaining("Nest could not find DatabaseService element")
			]);
		});
	});

	describe("when providers lists a controller", () => {
		it("answers 404 on its route", () => {
			expect.assertions(1);

			expect(printed("controller in providers")).toStrictEqual(["404"]);
		});

		it("answers 404 on the route of a controller that is a provider too", () => {
			expect.assertions(1);

			expect(printed("controller and provider in providers")).toStrictEqual(["404"]);
		});
	});

	describe("when controllers lists a controller that is a provider too", () => {
		it("answers on its route", () => {
			expect.assertions(1);

			expect(printed("controller and provider in controllers")).toStrictEqual(["200"]);
		});
	});

	describe("when controllers lists a class that is not a controller", () => {
		it("starts an application context with a provider", () => {
			expect.assertions(1);

			expect(printed("provider in controllers, in an application context")).toStrictEqual(["starts"]);
		});

		it("stops an HTTP application at startup for a provider", () => {
			expect.assertions(1);

			expect(printed("provider in controllers, in an HTTP application")).toStrictEqual([
				invalidController("UsersService")
			]);
		});

		it("stops an HTTP application at startup for a module", () => {
			expect.assertions(1);

			expect(printed("module in controllers, in an HTTP application")).toStrictEqual([
				invalidController("DatabaseModule")
			]);
		});
	});
});
