import { recordingContext } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { templateContexts } from "../testing/template-contexts";
import { reportPoorSubstitutions } from "./report-poor-substitutions";

/** What `reportPoorSubstitutions` reports for `template`, linted as the template file the fixture's `First` and `Second` components share. */
function reportsFor(template: string): unknown[] {
	const sourceCode = { getLocFromIndex: (index: number) => ({ column: index, line: 1 }), text: template };
	const { context, reports } = recordingContext(sourceCode);

	reportPoorSubstitutions(context, templateContexts("shared.html", template));

	return reports;
}

describe(reportPoorSubstitutions, { timeout: 60_000 }, () => {
	it("names the components in which the value is poor, when it is not in each", () => {
		expect.assertions(1);

		expect(reportsFor("<p>{{ value }}</p>")).toStrictEqual([
			{
				data: {
					components: "`First`",
					place: "interpolation",
					remedy: "read a property or format the value",
					renders: "`[object Object]`",
					type: "Address"
				},
				loc: { end: { column: 11, line: 1 }, start: { column: 6, line: 1 } },
				messageId: "poorTextInComponents"
			}
		]);
	});

	it("reports nothing for a template whose values stringify well", () => {
		expect.assertions(1);

		expect(reportsFor("<p>{{ value.toString() }}</p>")).toStrictEqual([]);
	});
});
