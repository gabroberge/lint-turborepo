import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { compileWithSwc } from "./compile-with-swc";
import type { ModuleFormat } from "./module-format";
import { runtimeFixturesDir } from "./runtime-fixtures-dir";

/** The JavaScript emitted for the `greeter.service.ts` of the `greeter` fixture, compiled to `format`. */
function emitted(format: ModuleFormat): string {
	const outDir = mkdtempSync(join(tmpdir(), "nestjs-swc-"));

	try {
		compileWithSwc([join(runtimeFixturesDir, "greeter/greeter.service.ts")], outDir, format);

		return readFileSync(join(outDir, "greeter.service.js"), "utf8");
	} finally {
		rmSync(outDir, { force: true, recursive: true });
	}
}

describe(compileWithSwc, () => {
	describe("when the format is esm", () => {
		it("emits import declarations and the constructor types as metadata", () => {
			expect.assertions(2);

			const code = emitted("esm");

			expect(code).toContain('import { Clock } from "./clock.js";');
			expect(code).toContain('typeof Clock === "undefined" ? Object : Clock');
		});
	});

	describe("when the format is commonjs", () => {
		it("emits require calls and the constructor types as metadata", () => {
			expect.assertions(2);

			const code = emitted("commonjs");

			expect(code).toContain('require("./clock.js")');
			expect(code).toContain('typeof _clock.Clock === "undefined" ? Object : _clock.Clock');
		});
	});
});
