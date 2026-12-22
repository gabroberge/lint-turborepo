import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { compileWithTsc } from "./compile-with-tsc";
import type { ModuleFormat } from "./module-format";
import { runtimeFixturesDir } from "./runtime-fixtures-dir";

/** The JavaScript emitted for the `greeter.service.ts` of the `greeter` fixture, compiled to `format`. */
function emitted(format: ModuleFormat): string {
	const greeter = join(runtimeFixturesDir, "greeter");
	const outDir = mkdtempSync(join(tmpdir(), "nestjs-tsc-"));

	try {
		compileWithTsc([join(greeter, "clock.ts"), join(greeter, "greeter.service.ts")], outDir, format);

		return readFileSync(join(outDir, "greeter.service.js"), "utf8");
	} finally {
		rmSync(outDir, { force: true, recursive: true });
	}
}

describe(compileWithTsc, () => {
	describe("when the format is esm", () => {
		it("emits import declarations and the constructor types as metadata", () => {
			expect.assertions(2);

			const code = emitted("esm");

			expect(code).toContain('import { Clock } from "./clock.js";');
			expect(code).toContain('__metadata("design:paramtypes", [Clock])');
		});
	});

	describe("when the format is commonjs", () => {
		it("emits require calls and the constructor types as metadata", () => {
			expect.assertions(2);

			const code = emitted("commonjs");

			expect(code).toContain('require("./clock.js")');
			expect(code).toContain('__metadata("design:paramtypes", [clock_js_1.Clock])');
		});
	});
});
