import type { Rule } from "@oxlint/plugins";
import { fileURLToPath } from "node:url";
import type ts from "typescript";
import { describe, expect, it } from "vitest";

import { lintAndFix } from "./lint-and-fix";
import { typeAwareRuleConfig } from "./type-aware-rule-config";

interface TypeServices {
	esTreeNodeToTSNodeMap: { get: (node: unknown) => ts.Node };
	program: ts.Program;
}

const reportType: Rule = {
	create(context) {
		const services = context.sourceCode.parserServices as unknown as TypeServices;
		const checker = services.program.getTypeChecker();

		return {
			Identifier(node) {
				if (node.name !== "value") {
					return;
				}

				const type = checker.getTypeAtLocation(services.esTreeNodeToTSNodeMap.get(node));

				context.report({ message: checker.typeToString(type), node });
			}
		};
	}
};

const fixtureDir = fileURLToPath(new URL("../fixtures/type-aware", import.meta.url));
const filename = `${fixtureDir}/file.ts`;
const config = [typeAwareRuleConfig("test", "report-type", reportType, "error", fixtureDir)];

describe(typeAwareRuleConfig, () => {
	it("gives the rule the type checker of the fixture project", () => {
		expect.assertions(1);

		const result = lintAndFix("export const value = 1 as const;\n", config, filename);

		expect(result.messages).toMatchObject([{ message: "1", ruleId: "test/report-type" }]);
	});

	it("types the linted code, not the file on disk", () => {
		expect.assertions(1);

		const result = lintAndFix('export const value = "text" as const;\n', config, filename);

		expect(result.messages).toMatchObject([{ message: '"text"' }]);
	});

	it("passes the rule entry through", () => {
		expect.assertions(1);

		const warnConfig = [typeAwareRuleConfig("test", "report-type", reportType, "warn", fixtureDir)];
		const result = lintAndFix("export const value = 1;\n", warnConfig, filename);

		expect(result.messages).toMatchObject([{ severity: 1 }]);
	});
});
