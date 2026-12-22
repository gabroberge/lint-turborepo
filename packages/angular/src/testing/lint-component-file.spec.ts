import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { noTemplateMethodCallsRule } from "../rules/no-template-method-calls/no-template-method-calls";
import { lintComponentFile } from "./lint-component-file";

const INLINE = fileURLToPath(new URL("../../fixtures/workspace/app/inline.ts", import.meta.url));

/** A component file of the workspace fixture, with `template` inline. */
function inline(template: string): string {
	return [
		'import { Component } from "@angular/core";',
		`@Component({ selector: "app-inline", template: \`${template}\` })`,
		"export class Inline {",
		'	protected readonly label = "inline";',
		"	protected format(): string {",
		"		return this.label;",
		"	}",
		"}"
	].join("\n");
}

describe(lintComponentFile, { timeout: 60_000 }, () => {
	it("lints the code as the TypeScript file, with the rule alone", () => {
		expect.assertions(1);

		expect(lintComponentFile(noTemplateMethodCallsRule, inline("{{ format() }}"), INLINE).messages).toMatchObject([
			{ messageId: "methodCall", ruleId: "angular/no-template-method-calls", severity: 2 }
		]);
	});

	it("gives no message for code the rule accepts", () => {
		expect.assertions(1);

		expect(lintComponentFile(noTemplateMethodCallsRule, inline("{{ label }}"), INLINE).messages).toStrictEqual([]);
	});
});
