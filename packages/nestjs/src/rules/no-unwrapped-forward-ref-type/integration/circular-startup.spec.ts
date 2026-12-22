import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { runFixture } from "../../../testing/nest-runtime/run-fixture";
import { fixtureDir } from "../testing/fixture-dir";

const BEFORE_INITIALIZATION = "ReferenceError: Cannot access 'ProfileService' before initialization";

describe("startup of two services that inject each other through forwardRef()", () => {
	describe("when the injection is typed as the class", () => {
		it.each([
			["parameter", "tsc", "esm"],
			["parameter", "swc", "esm"],
			["parameter", "swc", "commonjs"],
			["property", "tsc", "esm"],
			["property", "swc", "esm"],
			["property", "swc", "commonjs"]
		] as const)("fails to load for a %s, compiled with %s to %s", (site, compiler, format) => {
			expect.assertions(2);

			const run = runFixture(join(fixtureDir, site), { compiler, format });

			expect(run.status).toBe(1);
			expect(run.stderr).toContain(BEFORE_INITIALIZATION);
		});

		it.each([["parameter"], ["property"]])("starts for a %s, compiled with tsc to commonjs", (site) => {
			expect.assertions(1);

			const run = runFixture(join(fixtureDir, site), { compiler: "tsc", format: "commonjs" });

			expect(run).toStrictEqual({ status: 0, stderr: "", stdout: "profiles and users\n" });
		});
	});

	describe("when the injection is typed as a wrapper alias", () => {
		it.each([
			["tsc", "esm"],
			["tsc", "commonjs"],
			["swc", "esm"],
			["swc", "commonjs"]
		] as const)("starts, compiled with %s to %s", (compiler, format) => {
			expect.assertions(1);

			const run = runFixture(join(fixtureDir, "wrapped"), { compiler, format });

			expect(run).toStrictEqual({ status: 0, stderr: "", stdout: "profiles and users\n" });
		});
	});
});
