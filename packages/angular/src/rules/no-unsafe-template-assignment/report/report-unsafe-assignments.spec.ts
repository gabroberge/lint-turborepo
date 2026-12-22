import { recordingContext } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { templateContexts } from "../testing/template-contexts";
import { reportUnsafeAssignments } from "./report-unsafe-assignments";

/** What `reportUnsafeAssignments` reports for `template`, linted as the template file the fixture's `First` and `Second` components share. */
function reportsFor(template: string): unknown[] {
	const sourceCode = { getLocFromIndex: (index: number) => ({ column: index, line: 1 }), text: template };
	const { context, reports } = recordingContext(sourceCode);

	reportUnsafeAssignments(context, templateContexts("shared.html", template));

	return reports;
}

describe(reportUnsafeAssignments, { timeout: 60_000 }, () => {
	it("reports the bound expression, naming the components in which it is any", () => {
		expect.assertions(1);

		expect(reportsFor('<app-card [title]="value" />')).toStrictEqual([
			{
				data: { accepted: "string", components: "`First`", input: "title" },
				loc: { end: { column: 24, line: 1 }, start: { column: 19, line: 1 } },
				messageId: "unsafeAssignmentInComponents"
			}
		]);
	});

	it("reports nothing for a template whose bindings are typed", () => {
		expect.assertions(1);

		expect(reportsFor("<app-card [title]=\"'text'\" />")).toStrictEqual([]);
	});
});
