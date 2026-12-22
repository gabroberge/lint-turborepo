import { offsetPosition } from "@gabroberge/oxlint-estree";
import type { PluginRule } from "@gabroberge/oxlint-plugin";
import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { fixtureDir } from "../testing/fixture-dir";
import { lintComponentFile } from "../testing/lint-component-file";
import { templateVisitor } from "../workspace";
import { componentMembers } from "./component-members";
import { reportMembers } from "./report-members";

const reportEveryMember: PluginRule = {
	create(context) {
		return templateVisitor(context, (contexts) => {
			reportMembers(context, contexts, componentMembers, "member");
		});
	},
	defaultSeverity: "error",
	meta: { messages: { member: "Member `{{member}}`." }, schema: [], type: "problem" },
	name: "report-every-member"
};

describe(reportMembers, { timeout: 60_000 }, () => {
	it("reports each member on the name of its first declaration, with its name as data", () => {
		expect.assertions(1);

		const code = lines(
			'import { Component } from "@angular/core";',
			'@Component({ selector: "app-orders", template: "" })',
			"export class Orders {",
			"	total = 0;",
			"	get count(): number { return 0; }",
			"	set count(value: number) {}",
			"}"
		);
		const total = offsetPosition(code, code.indexOf("total"));
		const count = offsetPosition(code, code.indexOf("count"));
		const { messages } = lintComponentFile(
			reportEveryMember,
			code,
			`${fixtureDir("component-members")}/component.ts`
		);

		expect(messages).toMatchObject([
			{ ...total, endColumn: total.column + 5, message: "Member `total`." },
			{ ...count, endColumn: count.column + 5, message: "Member `count`." }
		]);
	});
});
