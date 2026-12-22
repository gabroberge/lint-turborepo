import { recordingContext } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { templateContexts } from "../testing/template-contexts";
import { reportUnsafeArguments } from "./report-unsafe-arguments";

/** What `reportUnsafeArguments` reports for `template`, linted as the template file the fixture's `First` and `Second` components share. */
function reportsFor(template: string): unknown[] {
	const sourceCode = { getLocFromIndex: (index: number) => ({ column: index, line: 1 }), text: template };
	const { context, reports } = recordingContext(sourceCode);

	reportUnsafeArguments(context, templateContexts("shared.html", template));

	return reports;
}

describe(reportUnsafeArguments, { timeout: 60_000 }, () => {
	it("reports the argument, naming the components in which it is any", () => {
		expect.assertions(1);

		expect(reportsFor("{{ select(value) }}")).toStrictEqual([
			{
				data: { components: "`First`", parameter: "number" },
				loc: { end: { column: 15, line: 1 }, start: { column: 10, line: 1 } },
				messageId: "unsafeArgumentInComponents"
			}
		]);
	});

	it("reports nothing for a template whose arguments are typed", () => {
		expect.assertions(1);

		expect(reportsFor("{{ select(1) }}")).toStrictEqual([]);
	});
});
