import { recordingContext } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { templateContexts } from "../testing/template-contexts";
import { reportUnnecessaryAssertions } from "./report-unnecessary-assertions";

/** What `reportUnnecessaryAssertions` reports for `template`, linted as the template file the fixture's `First` and `Second` components share. */
function reportsFor(template: string): unknown[] {
	const sourceCode = { getLocFromIndex: (index: number) => ({ column: index, line: 1 }), text: template };
	const { context, reports } = recordingContext(sourceCode);

	reportUnnecessaryAssertions(context, templateContexts("shared.html", template));

	return reports;
}

describe(reportUnnecessaryAssertions, { timeout: 60_000 }, () => {
	it("reports an assertion from the start of its operand to its `!`, with the fix", () => {
		expect.assertions(2);

		const [report] = reportsFor("{{ open! }}");

		expect(report).toMatchObject({
			data: { components: "`First`, `Second`", type: "boolean" },
			loc: { end: { column: 8, line: 1 }, start: { column: 3, line: 1 } },
			messageId: "unnecessary"
		});
		expect(report).toHaveProperty("fix");
	});

	it("names the components in which the assertion is unnecessary, without a fix, when it is not in each", () => {
		expect.assertions(2);

		const [report] = reportsFor("{{ total! }}");

		expect(report).toMatchObject({
			data: { components: "`Second`", type: "number" },
			messageId: "unnecessaryInComponents"
		});
		expect(report).not.toHaveProperty("fix");
	});

	it("reports without a fix an assertion whose `!` the text does not hold", () => {
		expect.assertions(2);

		const sourceCode = { getLocFromIndex: (index: number) => ({ column: index, line: 1 }), text: "{{ open }}" };
		const { context, reports } = recordingContext(sourceCode);

		reportUnnecessaryAssertions(context, templateContexts("shared.html", "{{ open! }}"));

		expect(reports).toMatchObject([{ messageId: "unnecessary" }]);
		expect(reports[0]).not.toHaveProperty("fix");
	});

	it("reports nothing for a template whose assertions are necessary", () => {
		expect.assertions(1);

		expect(reportsFor("{{ count! }}")).toStrictEqual([]);
	});
});
