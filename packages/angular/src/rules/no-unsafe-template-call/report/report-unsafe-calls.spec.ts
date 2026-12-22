import { recordingContext } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { templateContexts } from "../testing/template-contexts";
import { reportUnsafeCalls } from "./report-unsafe-calls";

/** What `reportUnsafeCalls` reports for `template`, linted as the template file the fixture's `First` and `Second` components share. */
function reportsFor(template: string): unknown[] {
	const sourceCode = { getLocFromIndex: (index: number) => ({ column: index, line: 1 }), text: template };
	const { context, reports } = recordingContext(sourceCode);

	reportUnsafeCalls(context, templateContexts("shared.html", template));

	return reports;
}

describe(reportUnsafeCalls, { timeout: 60_000 }, () => {
	it("reports the callee, naming the components in which it is any", () => {
		expect.assertions(1);

		expect(reportsFor("{{ run() }}")).toStrictEqual([
			{
				data: { components: "`First`" },
				loc: { end: { column: 6, line: 1 }, start: { column: 3, line: 1 } },
				messageId: "unsafeCallInComponents"
			}
		]);
	});

	it("reports nothing for a template whose calls are typed", () => {
		expect.assertions(1);

		expect(reportsFor("{{ title.toString() }}")).toStrictEqual([]);
	});
});
