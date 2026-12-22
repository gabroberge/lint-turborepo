import { recordingContext } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { templateContexts } from "../testing/template-contexts";
import { reportUnhandledSwitches } from "./report-unhandled-switches";

/** What `reportUnhandledSwitches` reports for `template`, linted as the template file the fixture's `First` and `Second` components share. */
function reportsFor(template: string): unknown[] {
	const sourceCode = { getLocFromIndex: (index: number) => ({ column: index, line: 1 }), text: template };
	const { context, reports } = recordingContext(sourceCode);

	reportUnhandledSwitches(context, templateContexts("shared.html", template));

	return reports;
}

describe(reportUnhandledSwitches, { timeout: 60_000 }, () => {
	it("reports a switch from the start to the end of its expression", () => {
		expect.assertions(1);

		expect(reportsFor("@switch (status) {}")).toMatchObject([
			{
				data: { components: "`First`, `Second`", members: '`"idle"`, `"done"`' },
				loc: { end: { column: 15, line: 1 }, start: { column: 9, line: 1 } },
				messageId: "unhandled"
			}
		]);
	});

	it("names the components in which the switch misses a value, when it is not in each", () => {
		expect.assertions(1);

		expect(reportsFor('@switch (status) { @case ("idle") {} @case ("done") {} }')).toMatchObject([
			{ data: { components: "`Second`", members: '`"loading"`' }, messageId: "unhandledInComponents" }
		]);
	});

	it("reports nothing for a switch that handles each value", () => {
		expect.assertions(1);

		expect(reportsFor("@switch (status) { @default {} }")).toStrictEqual([]);
	});
});
