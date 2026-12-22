import { recordingContext } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { templateContexts } from "../testing/template-contexts";
import { reportImpurePipes } from "./report-impure-pipes";

/** What `reportImpurePipes` reports for `template`, linted as the template file the fixture's `First` and `Second` components share. */
function reportsFor(template: string): unknown[] {
	const sourceCode = { getLocFromIndex: (index: number) => ({ column: index, line: 1 }), text: template };
	const { context, reports } = recordingContext(sourceCode);

	reportImpurePipes(context, templateContexts("shared.html", template));

	return reports;
}

describe(reportImpurePipes, { timeout: 60_000 }, () => {
	it("reports an impure pipe from the start to the end of its name", () => {
		expect.assertions(1);

		expect(reportsFor("<p>{{ title | poll }}</p>")).toStrictEqual([
			{
				data: { name: "poll" },
				loc: { end: { column: 18, line: 1 }, start: { column: 14, line: 1 } },
				messageId: "impurePipe"
			}
		]);
	});

	it("names the components in which the pipe is impure, when it is not in each", () => {
		expect.assertions(1);

		expect(reportsFor("{{ title | label }}")).toMatchObject([
			{ data: { components: "`Second`", name: "label" }, messageId: "impurePipeInComponents" }
		]);
	});

	it("reports nothing for a template without a pipe", () => {
		expect.assertions(1);

		expect(reportsFor("{{ title }}")).toStrictEqual([]);
	});
});
