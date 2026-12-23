import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * What the `typescript-loading` fixture prints: a process of its own that
 * imports the built plugin, lints with every rule of the plugin files in
 * which no typed rule has anything to check, then lints `checkedFile`, a
 * fixture file of a TypeScript project, with the typed rule `rule` alone,
 * and says each time whether `typescript` is loaded. The package must be
 * built from the current sources.
 */
function loadingReport(rule: string, checkedFile: string): string[] {
	const script = fileURLToPath(new URL("../fixtures/typescript-loading/main.mjs", import.meta.url));
	const run = spawnSync("node", [script, rule, checkedFile], { encoding: "utf8" });

	return [...run.stdout.split("\n"), run.stderr];
}

describe("loading of typescript by the plugin", { timeout: 60_000 }, () => {
	describe("in a process that lints files with nothing for a typed rule to check, then a file with something", () => {
		it.each([
			["nestjs/no-misplaced-module-metadata", "no-misplaced-module-metadata/project/src/reported.module.ts"],
			[
				"nestjs/no-multiple-provider-registrations",
				"no-multiple-provider-registrations/project/src/reported.module.ts"
			],
			["nestjs/no-request-scope-in-singleton-host", "no-request-scope-in-singleton-host/project/src/reported.ts"],
			["nestjs/no-unregistered-provider-exports", "no-unregistered-provider-exports/src/users/users.module.ts"],
			["nestjs/no-uninjectable-parameter", "no-uninjectable-parameter/enabled/src/reported.facade.ts"],
			["nestjs/no-unprovided-injectable", "no-unprovided-injectable/project/src/reported.ts"],
			["nestjs/prefer-no-content-response", "prefer-no-content-response/project/src/reported.controller.ts"],
			["nestjs/require-injectable-decorator", "require-injectable-decorator/project/src/reported.ts"],
			["nestjs/require-route-guard", "require-route-guard/project/src/users.controller.ts"],
			["nestjs/require-shutdown-hooks", "require-shutdown-hooks/project/src/reported.main.ts"]
		])("loads typescript only once %s checks a file", (rule, checkedFile) => {
			expect.assertions(1);

			expect(loadingReport(rule, checkedFile)).toStrictEqual([
				"plugin imported, typescript loaded: false",
				"syntactic rules report nestjs/no-forward-ref, typescript loaded: false",
				"every rule linted project files with nothing to check, typescript loaded: false",
				`the typed rule reports ${rule}, typescript loaded: true`,
				"",
				""
			]);
		});
	});
});
