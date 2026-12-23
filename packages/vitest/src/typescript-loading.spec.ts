import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * What the `typescript-loading` fixture prints: a process of its own that
 * imports the built plugin, lints with every rule a file in which no test
 * covers a property on its own, then a file in which one does, and says each
 * time whether `typescript` is loaded. The package must be built from the
 * current sources.
 */
function loadingReport(): string[] {
	const script = fileURLToPath(new URL("../fixtures/typescript-loading/main.mjs", import.meta.url));
	const run = spawnSync("node", [script], { encoding: "utf8" });

	return [...run.stdout.split("\n"), run.stderr];
}

describe("loading of typescript by the plugin", { timeout: 60_000 }, () => {
	describe("in a process that lints a file with no class to look for, then a file with one", () => {
		it("loads typescript only once no-inherited-property-test-matrix looks for a class", () => {
			expect.assertions(1);

			expect(loadingReport()).toStrictEqual([
				"plugin imported, typescript loaded: false",
				"every rule reports , typescript loaded: false",
				"every rule reports vitestExtended/no-inherited-property-test-matrix, typescript loaded: true",
				"",
				""
			]);
		});
	});
});
