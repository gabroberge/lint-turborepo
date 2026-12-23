import { lintAndFix } from "@gabroberge/oxlint-testing";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import tseslint from "typescript-eslint";
import { describe, expect, it } from "vitest";

import { bundledPlugin } from "../testing/bundled-plugin";
import { fixtureFile } from "../testing/module-index-fixture/fixture-file";
import { oxlintMessages } from "../testing/oxlint-messages";
import probePlugin from "./testing/probe-plugin";

const USERS_MODULE = fixtureFile("apps/api/src/users/users.module.ts");
const PROVIDERS =
	"UsersModule provides UsersService of users.service.ts, UsersService of ../admin/users.service.ts, provider";

/** What the probe rule reports for the users module of the fixture project under ESLint. */
function underEslint(): string[] {
	const config = {
		files: ["**/*.ts"],
		languageOptions: { parser: tseslint.parser, sourceType: "module" as const },
		plugins: { probe: probePlugin as never },
		rules: probePlugin.configs.all.rules
	};

	return lintAndFix(readFileSync(USERS_MODULE, "utf8"), [config], USERS_MODULE).messages.map(
		(message) => message.message
	);
}

/** What the probe rule reports for the users module of the fixture project under Oxlint. */
async function underOxlint(): Promise<string[]> {
	const plugin = await bundledPlugin(
		fileURLToPath(new URL("testing/probe-plugin.ts", import.meta.url)),
		"module-probe"
	);

	return oxlintMessages(plugin, "probe/module", USERS_MODULE);
}

describe("the module index under each linter", { timeout: 60_000 }, () => {
	describe("a rule that reads the providers of a module from the index", () => {
		it("gets the classes other files declare under ESLint", () => {
			expect.assertions(1);

			expect(underEslint()).toStrictEqual([PROVIDERS]);
		});

		it("gets the classes other files declare under Oxlint", async () => {
			expect.assertions(1);

			await expect(underOxlint()).resolves.toStrictEqual([PROVIDERS]);
		});
	});
});
