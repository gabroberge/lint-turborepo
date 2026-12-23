import { describe, expect, it } from "vitest";

import { readProbes } from "../testing/read-probes";
import { moduleEntryOf } from "./module-entry-of";
import { tokenNode } from "./token-node";

const IMPORTS = [
	'import { ConfigModule } from "@nestjs/config";',
	'import { USERS, UsersService } from "./users.service";'
];

/** The source text of the token node of the element assigned to `probe`. */
function tokenText(element: string): string | undefined {
	const [found] = readProbes([...IMPORTS, `probe = ${element};`], (sourceCode, expression) =>
		sourceCode.getText(tokenNode(moduleEntryOf(sourceCode, expression)))
	);

	return found;
}

describe(tokenNode, () => {
	describe("when the entry is a provider object", () => {
		it.each([
			["a substitution provider", "{ provide: USERS, useExisting: UsersService }"],
			["a factory provider", "{ provide: USERS, useFactory: () => null }"]
		])("returns the value of `provide` of %s", (_, element) => {
			expect.assertions(1);

			expect(tokenText(element)).toBe("USERS");
		});
	});

	describe("when the entry is anything else", () => {
		it.each([
			["a reference", "UsersService"],
			["a dynamic module call", "ConfigModule.forRoot()"],
			["an unknown entry", "USERS || UsersService"]
		])("returns %s itself", (_, element) => {
			expect.assertions(1);

			expect(tokenText(element)).toBe(element);
		});
	});
});
