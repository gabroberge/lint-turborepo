import { recordingContext } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { fixtureContexts } from "../../../testing/fixture-contexts";
import { fixtureProject } from "../testing/fixture-project";
import { reportMissingImports } from "./report-missing-imports";

/** What `reportMissingImports` reports for `template`, linted as the template file the fixture's `First` and `Second` components share. */
function reportsFor(template: string): unknown[] {
	const sourceCode = { getLocFromIndex: (index: number) => ({ column: index, line: 1 }), text: template };
	const { context, reports } = recordingContext(sourceCode);

	reportMissingImports(context, fixtureContexts(fixtureProject, "shared.html", template));

	return reports;
}

describe(reportMissingImports, { timeout: 60_000 }, () => {
	it("reports the name of an attribute, with its directives and what to import", () => {
		expect.assertions(1);

		expect(reportsFor("<p appHint></p>")).toStrictEqual([
			{
				data: {
					attribute: "appHint",
					components: "`First`, `Second`",
					directives: "`Hint`",
					imports: "`HintModule`"
				},
				loc: { end: { column: 10, line: 1 }, start: { column: 3, line: 1 } },
				messageId: "missingImport"
			}
		]);
	});

	it("names the directives in alphabetical order, with the message for several", () => {
		expect.assertions(1);

		expect(reportsFor("<p appTooltip></p>")).toMatchObject([
			{ data: { directives: "`Tooltip` and `TooltipAnchor`" }, messageId: "missingImports" }
		]);
	});

	it("names the components that miss the directive, when the others do not", () => {
		expect.assertions(1);

		expect(reportsFor("<p appTip></p>")).toMatchObject([
			{ data: { components: "`Second`" }, messageId: "missingImportInComponents" }
		]);
	});

	it("reports nothing for a template without such attributes", () => {
		expect.assertions(1);

		expect(reportsFor("<p title></p>")).toStrictEqual([]);
	});
});
