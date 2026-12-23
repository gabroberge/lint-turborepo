import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * What the `typescript-loading` fixture prints: a process of its own that imports the built plugin, then lints a file
 * with every rule, and says each time whether `typescript` is loaded.
 */
function loadingReport(): string[] {
	const script = fileURLToPath(new URL("../fixtures/typescript-loading/main.mjs", import.meta.url));
	const run = spawnSync("node", [script], { encoding: "utf8" });

	return [...run.stdout.split("\n"), run.stderr];
}

describe("loading of typescript by the plugin", { timeout: 60_000 }, () => {
	describe("in a process that imports the plugin, then lints a file", () => {
		it("loads typescript only once a rule analyzes a file", () => {
			expect.assertions(1);

			expect(loadingReport()).toStrictEqual([
				"plugin imported, typescript loaded: false",
				"file linted with 0 messages, typescript loaded: true",
				"",
				""
			]);
		});
	});
});
