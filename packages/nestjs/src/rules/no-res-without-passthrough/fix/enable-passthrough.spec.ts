import { lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";
import type { Rule } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { passthroughOf } from "../passthrough/passthrough-of";
import { enablePassthrough } from "./enable-passthrough";

const probe: Rule = {
	create(context) {
		return {
			CallExpression(node) {
				if (passthroughOf(node) !== "off") {
					return;
				}

				context.report({
					fix: (fixer) => enablePassthrough(fixer, node),
					message: "passthrough is off",
					node
				});
			}
		};
	},
	meta: { fixable: "code" }
};

/** `code` once the passthrough of each of its calls is enabled. */
function enabled(code: string): string {
	return lintAndFix(code, [singleRuleConfig("probe", "enable-passthrough", probe, "error")], "index.ts").output;
}

describe(enablePassthrough, () => {
	describe("when the call has no options", () => {
		it("adds the options object", () => {
			expect.assertions(1);

			expect(enabled("Res();")).toBe("Res({ passthrough: true });");
		});
	});

	describe("when the options do not set passthrough", () => {
		it("fills an empty object", () => {
			expect.assertions(1);

			expect(enabled("Res({});")).toBe("Res({ passthrough: true });");
		});

		it("adds the property before the others", () => {
			expect.assertions(1);

			expect(enabled("Res({ other: 1 });")).toBe("Res({ passthrough: true, other: 1 });");
		});

		it("keeps the wrapper of the object", () => {
			expect.assertions(1);

			expect(enabled("Res({} as const);")).toBe("Res({ passthrough: true } as const);");
		});
	});

	describe("when the options set passthrough to false", () => {
		it("replaces the value", () => {
			expect.assertions(1);

			expect(enabled("Res({ other: 1, passthrough: false });")).toBe("Res({ other: 1, passthrough: true });");
		});
	});
});
