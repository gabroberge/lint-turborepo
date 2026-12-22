import { recordingContext } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { templateContexts } from "../testing/template-contexts";
import { reportShadowings } from "./report-shadowings";

/** What `reportShadowings` reports for `template`, linted as the template file the fixture's `First` and `Second` components share. */
function reportsFor(template: string): unknown[] {
	const sourceCode = { getLocFromIndex: (index: number) => ({ column: index, line: 1 }), text: template };
	const { context, reports } = recordingContext(sourceCode);

	reportShadowings(context, templateContexts("shared.html", template));

	return reports;
}

describe(reportShadowings, { timeout: 60_000 }, () => {
	it("reports a hidden member from the start to the end of the declared name", () => {
		expect.assertions(1);

		expect(reportsFor("<input #title />")).toStrictEqual([
			{
				data: { components: "`First`, `Second`", hides: "", kind: "template reference", name: "title" },
				loc: { end: { column: 13, line: 1 }, start: { column: 8, line: 1 } },
				messageId: "shadowsMember"
			}
		]);
	});

	it("reports a hidden variable with what declares it", () => {
		expect.assertions(1);

		expect(reportsFor("@let x = 1; @if (true) { @let x = 2; }")).toMatchObject([
			{
				data: { hides: "`@let` declaration", kind: "`@let` declaration", name: "x" },
				messageId: "shadowsVariable"
			}
		]);
	});

	it("names the components in which the name is a member, when it is in some", () => {
		expect.assertions(1);

		expect(reportsFor("<input #status />")).toMatchObject([
			{ data: { components: "`First`" }, messageId: "shadowsMemberInComponents" }
		]);
	});

	it("reports nothing for a template that hides nothing", () => {
		expect.assertions(1);

		expect(reportsFor("<input #field />")).toStrictEqual([]);
	});
});
