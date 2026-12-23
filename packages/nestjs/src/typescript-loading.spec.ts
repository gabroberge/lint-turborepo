import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * What the `typescript-loading` fixture prints: a process of its own that
 * imports the built plugin, lints with every rule of the plugin a file
 * without a module class, then with the typed rule a module of a TypeScript
 * project, and says each time whether `typescript` is loaded. The package
 * must be built from the current sources.
 */
function loadingReport(): string[] {
	const script = fileURLToPath(new URL("../fixtures/typescript-loading/main.mjs", import.meta.url));
	const run = spawnSync("node", [script], { encoding: "utf8" });

	return [...run.stdout.split("\n"), run.stderr];
}

describe("loading of typescript by the plugin", { timeout: 60_000 }, () => {
	describe("in a process that lints files without a module, then a module of a project with the typed rule", () => {
		it("loads typescript only once the typed rule checks a module", () => {
			expect.assertions(1);

			expect(loadingReport()).toStrictEqual([
				"plugin imported, typescript loaded: false",
				"syntactic rules report nestjs/no-forward-ref, typescript loaded: false",
				"every rule linted a project file without a module, typescript loaded: false",
				"typed rules report nestjs/no-unregistered-provider-exports, typescript loaded: true",
				"",
				""
			]);
		});
	});
});
