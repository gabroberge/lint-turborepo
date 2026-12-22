import { recordingContext } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { templateContexts } from "../testing/template-contexts";
import { reportNonReactiveReads } from "./report-non-reactive-reads";

/** What `reportNonReactiveReads` reports for `template`, linted as the template file the fixture's `First` and `Second` components share. */
function reportsFor(template: string): unknown[] {
	const sourceCode = { getLocFromIndex: (index: number) => ({ column: index, line: 1 }), text: template };
	const { context, reports } = recordingContext(sourceCode);

	reportNonReactiveReads(context, templateContexts("shared.html", template));

	return reports;
}

describe(reportNonReactiveReads, { timeout: 60_000 }, () => {
	it("reports a non-reactive read from the start to the end of the name of the property", () => {
		expect.assertions(1);

		expect(reportsFor("<p>{{ count }}</p>")).toStrictEqual([
			{
				data: { components: "`First`, `Second`", path: "count" },
				loc: { end: { column: 11, line: 1 }, start: { column: 6, line: 1 } },
				messageId: "nonReactiveRead"
			}
		]);
	});

	it("names the components in which the read is not reactive, when it is in some", () => {
		expect.assertions(1);

		expect(reportsFor("{{ total }}")).toMatchObject([
			{ data: { components: "`First`", path: "total" }, messageId: "nonReactiveReadInComponents" }
		]);
	});

	it("reports nothing for a template that reads signals", () => {
		expect.assertions(1);

		expect(reportsFor("{{ title() }}")).toStrictEqual([]);
	});
});
