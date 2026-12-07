import type { Rule } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { lintAndFix } from "./lint-and-fix";
import { singleRuleConfig } from "./single-rule-config";

const renameFoo: Rule = {
	create(context) {
		return {
			Identifier(node) {
				if (node.name !== "foo") {
					return;
				}

				context.report({
					fix: (fixer) => fixer.replaceText(node, "bar"),
					message: "Rename foo.",
					node
				});
			}
		};
	},
	meta: { fixable: "code" }
};

const config = [singleRuleConfig("test", "rename-foo", renameFoo, "error")];

describe(lintAndFix, () => {
	it("reports with the namespaced rule id and applies the fix", () => {
		expect.assertions(2);

		const result = lintAndFix("type Count = number;\nfoo;\n", config, "index.ts");

		expect(result.messages).toMatchObject([{ message: "Rename foo.", ruleId: "test/rename-foo", severity: 2 }]);
		expect(result.output).toBe("type Count = number;\nbar;\n");
	});

	it("leaves code without a problem unchanged", () => {
		expect.assertions(2);

		const result = lintAndFix("const baz = 1;\n", config, "index.ts");

		expect(result.messages).toStrictEqual([]);
		expect(result.output).toBe("const baz = 1;\n");
	});

	it("passes the rule entry through", () => {
		expect.assertions(1);

		const warnConfig = [singleRuleConfig("test", "rename-foo", renameFoo, "warn")];

		expect(lintAndFix("foo;\n", warnConfig, "index.ts").messages).toMatchObject([{ severity: 1 }]);
	});
});
