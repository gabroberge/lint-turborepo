import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * What the `typescript-loading` fixture prints: a process of its own that
 * imports the built plugin, lints with its syntactic rules, then with its
 * typed rules, and says each time whether `typescript` is loaded. The
 * package must be built from the current sources.
 */
function loadingReport(): string[] {
	const script = fileURLToPath(new URL("../fixtures/typescript-loading/main.mjs", import.meta.url));
	const run = spawnSync("node", [script], { encoding: "utf8" });

	return [...run.stdout.split("\n"), run.stderr];
}

describe("loading of typescript by the plugin", { timeout: 60_000 }, () => {
	describe("in a process that lints with the syntactic rules, then with the typed rules", () => {
		it("loads typescript only once a typed rule lints", () => {
			expect.assertions(1);

			expect(loadingReport()).toStrictEqual([
				"plugin imported, typescript loaded: false",
				"syntactic rules report angular/ordered-signals, typescript loaded: false",
				"typed rules report angular/no-template-method-calls, typescript loaded: true",
				"",
				""
			]);
		});
	});
});
