import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { runFixture } from "./run-fixture";
import { runtimeFixturesDir } from "./runtime-fixtures-dir";

describe(runFixture, () => {
	describe("when the fixture starts a Nest application", () => {
		it.each([
			["tsc", "esm"],
			["tsc", "commonjs"],
			["swc", "esm"],
			["swc", "commonjs"]
		] as const)("returns what the application wrote, compiled with %s to %s", (compiler, format) => {
			expect.assertions(1);

			const run = runFixture(join(runtimeFixturesDir, "greeter"), { compiler, format });

			expect(run).toStrictEqual({ status: 0, stderr: "", stdout: "hello at noon\n" });
		});
	});

	describe("when the fixture throws while it loads", () => {
		it("returns the failing status and the error", () => {
			expect.assertions(2);

			const run = runFixture(join(runtimeFixturesDir, "failing"), { compiler: "tsc", format: "esm" });

			expect(run.status).toBe(1);
			expect(run.stderr).toContain("Error: the fixture failed to start");
		});
	});
});
