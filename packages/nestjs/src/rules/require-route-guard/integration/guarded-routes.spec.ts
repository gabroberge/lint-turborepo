import { describe, expect, it } from "vitest";

import { runFixture } from "../../../testing/nest-runtime/run-fixture";
import { fixtureDir } from "../testing/fixture-dir";

describe("guards of a route", () => {
	describe("when each route is requested and the only guard refuses every request", () => {
		it("refuses a route guarded on its handler, its class, a base class or through a composite decorator, and serves the others", () => {
			expect.assertions(1);

			const run = runFixture(fixtureDir, { compiler: "tsc", format: "esm" });

			expect(run).toStrictEqual({
				status: 0,
				stderr: "",
				stdout: [
					"per-handler/guarded: 403",
					"per-handler/sibling: 200",
					"per-handler/empty: 200",
					"per-handler/composite: 403",
					"class-level: 403",
					"inherited: 403",
					""
				].join("\n")
			});
		});
	});
});
