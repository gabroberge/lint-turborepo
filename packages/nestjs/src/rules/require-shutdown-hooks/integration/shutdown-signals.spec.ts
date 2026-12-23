import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { runFixture } from "../../../testing/nest-runtime/run-fixture";
import { fixtureDir } from "../testing/fixture-dir";

/** What the lifecycle provider and the HTTP server of an application print when `signal` shuts it down. */
function shutdown(signal: string, ...closed: string[]): string {
	const printed = [
		"onModuleDestroy()",
		`beforeApplicationShutdown(${signal})`,
		...closed,
		`onApplicationShutdown(${signal})`
	];

	return `[${printed.join(", ")}]`;
}

describe("what a termination signal does to a listening Nest application", { timeout: 120_000 }, () => {
	const run = runFixture(join(fixtureDir, "runtime"), { compiler: "tsc", format: "esm" });

	/** What the application of `scenario` printed after `signal`, and how its process ended. */
	function outcome(scenario: string, signal: string): string[] {
		const start = `${scenario}, ${signal}: `;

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

	describe("an application that enables no shutdown hook", () => {
		it.each([["http without hooks"], ["microservice without hooks"]])(
			"is killed by the signal before any hook runs, for %s",
			(scenario) => {
				expect.assertions(1);

				expect(outcome(scenario, "SIGTERM")).toStrictEqual(["[], ended by SIGTERM"]);
			}
		);
	});

	describe("an HTTP application that enables the shutdown hooks", () => {
		it.each([["SIGTERM"], ["SIGINT"]])("runs its hooks and closes its server on %s", (signal) => {
			expect.assertions(1);

			expect(outcome("http with hooks", signal)).toStrictEqual([
				`${shutdown(signal, "http server closed")}, ended by ${signal}`
			]);
		});
	});

	describe("an HTTP application that enables the shutdown hooks for SIGTERM only", () => {
		it("runs its hooks on SIGTERM", () => {
			expect.assertions(1);

			expect(outcome("http with hooks for SIGTERM", "SIGTERM")).toStrictEqual([
				`${shutdown("SIGTERM", "http server closed")}, ended by SIGTERM`
			]);
		});

		it("is killed by SIGINT before any hook runs", () => {
			expect.assertions(1);

			expect(outcome("http with hooks for SIGTERM", "SIGINT")).toStrictEqual(["[], ended by SIGINT"]);
		});
	});

	describe("an HTTP application whose SIGTERM handler closes it", () => {
		it("runs its hooks without a signal name and exits by itself", () => {
			expect.assertions(1);

			expect(outcome("http with a handler that closes", "SIGTERM")).toStrictEqual([
				`${shutdown("", "http server closed")}, ended by exit code 0`
			]);
		});
	});

	describe("a microservice that enables the shutdown hooks", () => {
		it("runs its hooks on SIGTERM", () => {
			expect.assertions(1);

			expect(outcome("microservice with hooks", "SIGTERM")).toStrictEqual([
				`${shutdown("SIGTERM")}, ended by SIGTERM`
			]);
		});
	});

	describe("a hybrid application", () => {
		it("runs its hooks and closes its server and its microservice once the host enables the hooks", () => {
			expect.assertions(1);

			// The server and the microservice close concurrently: either may print first.
			expect([
				[`${shutdown("SIGTERM", "http server closed", "microservice closed")}, ended by SIGTERM`],
				[`${shutdown("SIGTERM", "microservice closed", "http server closed")}, ended by SIGTERM`]
			]).toContainEqual(outcome("hybrid with hooks on the host", "SIGTERM"));
		});

		it("runs its hooks but leaves its server open once only the microservice enables them", () => {
			expect.assertions(1);

			expect(outcome("hybrid with hooks on the microservice", "SIGTERM")).toStrictEqual([
				`${shutdown("SIGTERM")}, ended by SIGTERM`
			]);
		});
	});
});
