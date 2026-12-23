import { lines, lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";
import type { Rule } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { addDecorator } from "./add-decorator";

const probe: Rule = {
	create(context) {
		return {
			ClassDeclaration(node) {
				if (node.decorators.length > 0) {
					return;
				}

				context.report({
					fix: (fixer) => addDecorator(fixer, context.sourceCode, node, "Injectable"),
					message: "the class has no decorator",
					node
				});
			}
		};
	},
	meta: { fixable: "code" }
};

/** `code` once each of its classes without a decorator has `@Injectable()`. */
function decorated(...code: string[]): string {
	return lintAndFix(lines(...code), [singleRuleConfig("probe", "add-decorator", probe, "error")], "mailer.ts").output;
}

describe(addDecorator, () => {
	describe("when the file imports other names from @nestjs/common", () => {
		it("adds the decorator above the export and the name to the import", () => {
			expect.assertions(1);

			const output = decorated('import { Inject } from "@nestjs/common";', "", "export class Mailer {}");

			expect(output).toBe(
				lines(
					'import { Inject, Injectable } from "@nestjs/common";',
					"",
					"@Injectable()",
					"export class Mailer {}"
				)
			);
		});
	});

	describe("when the file already imports the decorator", () => {
		it("adds the decorator alone", () => {
			expect.assertions(1);

			const output = decorated('import { Injectable } from "@nestjs/common";', "class Mailer {}");

			expect(output).toBe(
				lines('import { Injectable } from "@nestjs/common";', "@Injectable()", "class Mailer {}")
			);
		});
	});

	describe("when the file does not import from @nestjs/common", () => {
		it("adds an import after the last one", () => {
			expect.assertions(1);

			const output = decorated('import { Config } from "./config";', "", "export default class Mailer {}");

			expect(output).toBe(
				lines(
					'import { Config } from "./config";',
					'import { Injectable } from "@nestjs/common";',
					"",
					"@Injectable()",
					"export default class Mailer {}"
				)
			);
		});

		it("adds the import, then the decorator, above a class that starts the file", () => {
			expect.assertions(1);

			expect(decorated("export class Mailer {}")).toBe(
				lines('import { Injectable } from "@nestjs/common";', "@Injectable()", "export class Mailer {}")
			);
		});
	});

	describe("when the class is indented", () => {
		it("writes the class under the decorator with the same indentation", () => {
			expect.assertions(1);

			const output = decorated(
				'import { Injectable } from "@nestjs/common";',
				"function build() {",
				"\tabstract class Mailer {}",
				"}"
			);

			expect(output).toBe(
				lines(
					'import { Injectable } from "@nestjs/common";',
					"function build() {",
					"\t@Injectable()",
					"\tabstract class Mailer {}",
					"}"
				)
			);
		});
	});
});
