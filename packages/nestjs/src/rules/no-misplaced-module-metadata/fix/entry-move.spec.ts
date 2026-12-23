import { arrayPropertyKey } from "@gabroberge/oxlint-estree";
import { lines, lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";
import type { LintResult } from "@gabroberge/oxlint-testing";
import type { Rule } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { entryMove } from "./entry-move";

const probe: Rule = {
	create(context) {
		return {
			ArrayExpression(array) {
				const node = array.elements.find(
					(element) => element?.type === "Identifier" && element.name === "Moved"
				);
				if (node?.type !== "Identifier" || arrayPropertyKey(node) === "imports") {
					return;
				}

				const move = entryMove(context.sourceCode, node, "imports");
				if (move === null) {
					context.report({ message: "`Moved` cannot be moved", node });

					return;
				}

				context.report({ fix: move, message: "`Moved` is outside imports", node });
			}
		};
	},
	meta: { fixable: "code" }
};

/** `code` once the `Moved` of its object literal is in `imports`. */
function moved(...code: string[]): string {
	return moving(...code).output;
}

function moving(...code: string[]): LintResult {
	return lintAndFix(lines(...code), [singleRuleConfig("probe", "entry-move", probe, "error")], "app.module.ts");
}

describe(entryMove, () => {
	describe("when the object sets the target to an array literal", () => {
		it.each([
			[
				"from an array written before the target",
				"options = { providers: [A, Moved], imports: [B] };",
				"options = { providers: [A], imports: [B, Moved] };"
			],
			[
				"from an array written after the target",
				"options = { imports: [B], providers: [Moved, A] };",
				"options = { imports: [B, Moved], providers: [A] };"
			],
			[
				"into an empty array, leaving an empty array",
				"options = { imports: [], providers: [Moved] };",
				"options = { imports: [Moved], providers: [] };"
			]
		])("moves the element %s", (_, code, expected) => {
			expect.assertions(1);

			expect(moved(code)).toBe(lines(expected));
		});

		it("moves the element to a line of its own in arrays written on several lines", () => {
			expect.assertions(1);

			const output = moved(
				"options = {",
				"\timports: [",
				"\t\tB",
				"\t],",
				"\tproviders: [",
				"\t\tMoved,",
				"\t\tA",
				"\t]",
				"};"
			);

			expect(output).toBe(
				lines(
					"options = {",
					"\timports: [",
					"\t\tB,",
					"\t\tMoved",
					"\t],",
					"\tproviders: [",
					"\t\tA",
					"\t]",
					"};"
				)
			);
		});
	});

	describe("when the object does not set the target", () => {
		it("adds the property after the last one", () => {
			expect.assertions(1);

			expect(moved("options = { providers: [A, Moved] };")).toBe(
				lines("options = { providers: [A], imports: [Moved] };")
			);
		});

		it("adds the property on its own line after one written on its own line", () => {
			expect.assertions(1);

			const output = moved("options = {", "\tcontrollers: [A],", "\tproviders: [Moved]", "};");

			expect(output).toBe(
				lines("options = {", "\tcontrollers: [A],", "\tproviders: [],", "\timports: [Moved]", "};")
			);
		});
	});

	describe("when the move cannot be read from the code", () => {
		it.each([
			["a target set to a name", "options = { imports: shared, providers: [Moved] };"],
			["an object with a spread", "options = { ...base, providers: [Moved] };"],
			["an element written in parentheses", "options = { providers: [(Moved), A] };"],
			["an array that is not the value of a property", "providers = [Moved];"],
			["an array under a type assertion", "options = { providers: [Moved] as const };"]
		])("leaves the code as it is for %s", (_, code) => {
			expect.assertions(2);

			const result = moving(code);

			expect(result.messages).toMatchObject([{ message: "`Moved` cannot be moved" }]);
			expect(result.output).toBe(lines(code));
		});
	});
});
