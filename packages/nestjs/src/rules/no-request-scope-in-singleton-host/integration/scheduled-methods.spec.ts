import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { runFixture } from "../../../testing/nest-runtime/run-fixture";
import { fixtureDir } from "../testing/fixture-dir";

const ABSENT = "constructed 0, ran []";

/** The warning `@nestjs/schedule` logs for the method `method` of `host`, scheduled as `job`. */
function refused(job: string, host: string, method: string): string {
	return `Cannot register ${job} "${host}@${method}" because it is defined in a non static provider.`;
}

describe("what Nest does with the scheduled methods of a class, by its scope", { timeout: 60_000 }, () => {
	const run = runFixture(join(fixtureDir, "schedule"), { compiler: "tsc", format: "esm" });

	/** What the application printed under `label`. */
	function printed(label: string): string[] {
		const start = `${label}: `;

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

	describe("a class in the default scope", () => {
		it("is instantiated once and runs its cron, interval and timeout methods", () => {
			expect.assertions(1);

			expect(printed("singleton")).toStrictEqual(["constructed 1, ran [cron, interval, timeout]"]);
		});

		it("runs a method that resolves a request-scoped provider with ModuleRef", () => {
			expect.assertions(1);

			expect(printed("module-ref")).toStrictEqual(["constructed 1, ran [cron for acme]"]);
		});
	});

	describe("a class that declares the request scope", () => {
		it.each([
			["without durable", "scoped"],
			["with durable", "durable"]
		])("is never instantiated and runs none of its methods, %s", (_, label) => {
			expect.assertions(1);

			expect(printed(label)).toStrictEqual([ABSENT]);
		});
	});

	describe("a class in the default scope that injects what is request-scoped", () => {
		it.each([
			["a request-scoped class", "injects-scoped"],
			["a class that injects a request-scoped class", "injects-nested"],
			["a durable request-scoped class", "injects-durable"],
			["the REQUEST token", "injects-request"]
		])("is never instantiated and runs none of its methods, for %s", (_, label) => {
			expect.assertions(1);

			expect(printed(label)).toStrictEqual([ABSENT]);
		});
	});

	describe("a class that injects a request-scoped class a provider object replaces", () => {
		it("is instantiated once and runs its method", () => {
			expect.assertions(1);

			expect(printed("replaced")).toStrictEqual(["constructed 1, ran [cron]"]);
		});
	});

	describe("the warnings logged when the application starts", () => {
		it("name each scheduled method of a request-scoped class, and nothing else", () => {
			expect.assertions(1);

			expect(printed("warning")).toStrictEqual([
				refused("cron job", "DurableJobs", "cron"),
				refused("cron job", "InjectsDurableJobs", "cron"),
				refused("cron job", "InjectsNestedJobs", "cron"),
				refused("cron job", "InjectsRequestJobs", "cron"),
				refused("cron job", "InjectsScopedJobs", "cron"),
				refused("cron job", "ScopedJobs", "cron"),
				refused("interval", "InjectsScopedJobs", "interval"),
				refused("interval", "ScopedJobs", "interval"),
				refused("timeout", "InjectsScopedJobs", "timeout"),
				refused("timeout", "ScopedJobs", "timeout")
			]);
		});
	});
});
