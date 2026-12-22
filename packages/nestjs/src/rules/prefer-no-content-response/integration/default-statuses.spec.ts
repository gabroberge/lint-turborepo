import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { runFixture } from "../../../testing/nest-runtime/run-fixture";
import { fixtureDir } from "../testing/fixture-dir";

describe("status of a handler that returns nothing", { timeout: 60_000 }, () => {
	describe("when each route of an application on Express is requested", () => {
		it("answers the default status of the first method decorator with an empty body, unless @HttpCode() declares one", () => {
			expect.assertions(1);

			const run = runFixture(join(fixtureDir, "runtime"), { compiler: "tsc", format: "esm" });

			expect(run).toStrictEqual({
				status: 0,
				stderr: "",
				stdout: [
					"GET found: 200, empty body: true",
					"DELETE removed: 200, empty body: true",
					"POST created: 201, empty body: true",
					"POST undefined: 201, empty body: true",
					"GET any: 200, empty body: true",
					"POST any: 200, empty body: true",
					"GET both: 200, empty body: true",
					"POST both: 404, empty body: false",
					"POST declared: 204, empty body: true",
					"GET null: 200, empty body: true",
					"GET value: 200, empty body: false",
					""
				].join("\n")
			});
		});
	});
});
