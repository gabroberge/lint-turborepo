import { recordingContext } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { templateContexts } from "../testing/template-contexts";
import { reportLooseConditions } from "./report-loose-conditions";

/** What `reportLooseConditions` reports for `template`, linted as the template file the fixture's `First` and `Second` components share. */
function reportsFor(template: string): unknown[] {
	const sourceCode = { getLocFromIndex: (index: number) => ({ column: index, line: 1 }), text: template };
	const { context, reports } = recordingContext(sourceCode);

	reportLooseConditions(context, templateContexts("shared.html", template));

	return reports;
}

describe(reportLooseConditions, { timeout: 60_000 }, () => {
	it("reports a loose condition from the start to the end of its expression", () => {
		expect.assertions(1);

		expect(reportsFor("@if (count) {}")).toStrictEqual([
			{
				data: {
					components: "`First`, `Second`",
					falsy: "for `null` or `undefined`, and for `0` or `NaN`",
					type: "number | undefined"
				},
				loc: { end: { column: 10, line: 1 }, start: { column: 5, line: 1 } },
				messageId: "ambiguous"
			}
		]);
	});

	it("names the components in which the condition is loose, when it is not in each", () => {
		expect.assertions(1);

		expect(reportsFor("@if (total) {}")).toMatchObject([
			{ data: { components: "`First`", type: "number | undefined" }, messageId: "ambiguousInComponents" }
		]);
	});

	it("reports nothing for a template whose conditions are sound", () => {
		expect.assertions(1);

		expect(reportsFor("@if (open) {}")).toStrictEqual([]);
	});
});
