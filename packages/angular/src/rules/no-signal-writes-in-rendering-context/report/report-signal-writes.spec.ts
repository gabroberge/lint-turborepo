import { recordingContext } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { templateContexts } from "../testing/template-contexts";
import { reportSignalWrites } from "./report-signal-writes";

/** What `reportSignalWrites` reports for `template`, linted as the template file the fixture's `First` and `Second` components share. */
function reportsFor(template: string): unknown[] {
	const sourceCode = { getLocFromIndex: (index: number) => ({ column: index, line: 1 }), text: template };
	const { context, reports } = recordingContext(sourceCode);

	reportSignalWrites(context, templateContexts("shared.html", template));

	return reports;
}

describe(reportSignalWrites, { timeout: 60_000 }, () => {
	it("reports a write that a template makes from the start to the end of the call", () => {
		expect.assertions(1);

		expect(reportsFor("<p>{{ reads.set(1) }}</p>")).toStrictEqual([
			{
				data: { call: "reads.set(…)", components: "`First`, `Second`" },
				loc: { end: { column: 18, line: 1 }, start: { column: 6, line: 1 } },
				messageId: "directWrite"
			}
		]);
	});

	it("names the member that holds the write, and the components in which it does, when it is in some", () => {
		expect.assertions(1);

		expect(reportsFor("{{ label }}")).toStrictEqual([
			{
				data: { call: "reads.update(…)", components: "`First`", member: "label" },
				loc: { end: { column: 8, line: 1 }, start: { column: 3, line: 1 } },
				messageId: "writeInMemberInComponents"
			}
		]);
	});

	it("reports nothing for a template that writes no signal", () => {
		expect.assertions(1);

		expect(reportsFor("{{ reads() }}")).toStrictEqual([]);
	});
});
