import { recordingContext } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { templateContexts } from "../testing/template-contexts";
import { reportUnsafeMembers } from "./report-unsafe-members";

/** What `reportUnsafeMembers` reports for `template`, linted as the template file the fixture's `First` and `Second` components share. */
function reportsFor(template: string): unknown[] {
	const sourceCode = { getLocFromIndex: (index: number) => ({ column: index, line: 1 }), text: template };
	const { context, reports } = recordingContext(sourceCode);

	reportUnsafeMembers(context, templateContexts("shared.html", template));

	return reports;
}

describe(reportUnsafeMembers, { timeout: 60_000 }, () => {
	it("reports the name of a member read from any in each component", () => {
		expect.assertions(1);

		expect(reportsFor("{{ title.length }}{{ value.name }}")).toStrictEqual([
			{
				data: { components: "`First`", name: "name" },
				loc: { end: { column: 31, line: 1 }, start: { column: 27, line: 1 } },
				messageId: "unsafeMemberInComponents"
			}
		]);
	});

	it("reports a key without a name", () => {
		expect.assertions(1);

		expect(reportsFor("{{ value[0] }}")).toMatchObject([
			{ data: { components: "`First`" }, messageId: "unsafeKeyInComponents" }
		]);
	});

	it("reports nothing for a template whose reads are typed", () => {
		expect.assertions(1);

		expect(reportsFor("{{ title.length }}")).toStrictEqual([]);
	});
});
