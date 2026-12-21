import { lintAndFix, typeAwareRuleConfig } from "@gabroberge/oxlint-testing";
import type { Rule } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { lintComponentFile } from "./lint-component-file";
import { noTemplateMethodCallsRule } from "./no-template-method-calls";
import { componentSource } from "./testing/component-source";
import { fixtureDir } from "./testing/fixture-dir";

const rule: Rule = { ...noTemplateMethodCallsRule, create: lintComponentFile };
const config = [typeAwareRuleConfig("test", "rule", rule, "error", fixtureDir)];

/** The message ids `lintComponentFile` reports for a component whose metadata properties are `metadata`. */
function messageIds(metadata: string): (string | null | undefined)[] {
	return lintAndFix(componentSource(metadata), config, `${fixtureDir}/component.ts`).messages.map(
		(message) => message.messageId
	);
}

describe(lintComponentFile, { timeout: 30_000 }, () => {
	it("reports a method call of an inline template", () => {
		expect.assertions(1);

		expect(messageIds("template: `{{ isValid() }}`")).toStrictEqual(["methodCall"]);
	});

	it("reports a method call of a host binding", () => {
		expect.assertions(1);

		expect(messageIds('host: { "[class.active]": "isValid()" }')).toStrictEqual(["methodCall"]);
	});

	it("reports a template file in another directory on templateUrl", () => {
		expect.assertions(1);

		expect(messageIds('templateUrl: "./templates/method-call.html"')).toStrictEqual(["methodCallInTemplateFile"]);
	});

	it("leaves a template file next to the component to its own lint", () => {
		expect.assertions(1);

		expect(messageIds('templateUrl: "./sibling.html"')).toStrictEqual([]);
	});
});
