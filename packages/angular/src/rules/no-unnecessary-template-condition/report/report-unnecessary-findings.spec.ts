import { recordingContext } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { fixtureContexts } from "../../../testing/fixture-contexts";
import { conditionFixtureDir } from "../testing/fixture-dir";
import { reportUnnecessaryFindings } from "./report-unnecessary-findings";

/** What `reportUnnecessaryFindings` reports for `template`, linted as the template file the fixture's `First` and `Second` components share. */
function reportsFor(template: string): unknown[] {
	const sourceCode = { getLocFromIndex: (index: number) => ({ column: index, line: 1 }), text: template };
	const { context, reports } = recordingContext(sourceCode);

	reportUnnecessaryFindings(context, fixtureContexts(conditionFixtureDir, "shared.html", template));

	return reports;
}

describe(reportUnnecessaryFindings, { timeout: 60_000 }, () => {
	it("reports a finding from the start to the end of what it is about", () => {
		expect.assertions(1);

		expect(reportsFor("{{ draft === draft }}")).toStrictEqual([
			{
				data: {
					components: "`First`, `Second`",
					left: "{ text: string; } | null",
					result: "true",
					right: "{ text: string; } | null"
				},
				loc: { end: { column: 18, line: 1 }, start: { column: 3, line: 1 } },
				messageId: "constantComparison"
			}
		]);
	});

	it("names the components in which the outcome is decided, when it is not in each", () => {
		expect.assertions(1);

		expect(reportsFor("{{ settings?.title }}")).toMatchObject([
			{
				data: { components: "`First`", type: "{ title: string; }" },
				messageId: "unnecessaryOptionalChainInComponents"
			}
		]);
	});

	it("reports nothing for a template whose outcomes are not decided", () => {
		expect.assertions(1);

		expect(reportsFor("@if (draft) {}")).toStrictEqual([]);
	});
});
