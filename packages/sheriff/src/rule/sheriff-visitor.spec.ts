import type { LineMessage } from "@gabroberge/oxlint-testing";
import { lineMessages, lintAndFix, lines, singleRuleConfig } from "@gabroberge/oxlint-testing";
import type { Rule } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { UserError } from "../error";
import { sheriffMessages } from "./sheriff-messages";
import { sheriffVisitor } from "./sheriff-visitor";

function messagesOf(rule: Rule, code: string): LineMessage[] {
	return lineMessages(lintAndFix(code, [singleRuleConfig("test", "rule", rule, "error")], "main.ts").messages);
}

function ruleChecking(checkImport: (importCommand: string) => string | undefined): Rule {
	return {
		create(context) {
			return sheriffVisitor(context, "Test Rule", checkImport);
		},
		meta: { messages: sheriffMessages }
	};
}

describe(sheriffVisitor, () => {
	describe("module sources", () => {
		it("checks imports, dynamic imports and re-exports written as string literals", () => {
			expect.assertions(1);

			const code = lines(
				'import "./a";',
				'const b = import("./b");',
				'export * from "./c";',
				'export { d } from "./d";',
				"export { b };",
				"const e = import(`./e`);"
			);

			expect(
				messagesOf(
					ruleChecking((importCommand) => importCommand),
					code
				)
			).toStrictEqual([
				{ line: 1, message: "./a" },
				{ line: 2, message: "./b" },
				{ line: 3, message: "./c" },
				{ line: 4, message: "./d" }
			]);
		});
	});

	describe("error while checking", () => {
		it("reports it once, then stops for the file", () => {
			expect.assertions(1);

			const rule = ruleChecking(() => {
				throw new UserError("SH-002", "No rule");
			});

			expect(messagesOf(rule, lines('import "./a";', 'import "./b";'))).toStrictEqual([
				{ line: 1, message: "User Error: SH-002 - No rule" }
			]);
		});
	});
});
