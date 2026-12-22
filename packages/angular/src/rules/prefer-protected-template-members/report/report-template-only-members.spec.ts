import { offsetPosition } from "@gabroberge/oxlint-estree";
import { describe, expect, it } from "vitest";

import { lintComponentFile } from "../../../testing/lint-component-file";
import { preferProtectedTemplateMembersRule } from "../prefer-protected-template-members";
import { componentSource } from "../testing/component-source";
import { protectedMembersFixtureDir } from "../testing/fixture-dir";
import { reportTemplateOnlyMembers } from "./report-template-only-members";

describe(reportTemplateOnlyMembers, { timeout: 60_000 }, () => {
	it("reports each template-only member on its name, with the name as data", () => {
		expect.assertions(1);

		const code = componentSource("template: `{{ total }} {{ label }}`", "total = 0;", "label = '';");
		const total = offsetPosition(code, code.indexOf("total = 0"));
		const label = offsetPosition(code, code.indexOf("label = ''"));
		const { messages } = lintComponentFile(
			preferProtectedTemplateMembersRule,
			code,
			`${protectedMembersFixtureDir}/component.ts`
		);

		expect(messages).toMatchObject([
			{ ...total, endColumn: total.column + 5, messageId: "templateOnlyMember" },
			{ ...label, endColumn: label.column + 5, messageId: "templateOnlyMember" }
		]);
	});
});
