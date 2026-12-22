import { recordingContext } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { sharedWorkspace } from "../../../workspace";
import { templateFileDir } from "../testing/template-file-dir";
import { reportMethodCalls } from "./report-method-calls";

/** What `reportMethodCalls` reports for `template`, linted as the template file the fixture's `First` and `Second` components share. */
function reportsFor(template: string): unknown[] {
	const sourceCode = { getLocFromIndex: (index: number) => ({ column: index, line: 1 }), text: template };
	const { context, reports } = recordingContext(sourceCode);

	reportMethodCalls(context, sharedWorkspace().templateContexts(`${templateFileDir}/shared.html`, template));

	return reports;
}

describe(reportMethodCalls, { timeout: 60_000 }, () => {
	it("reports a method call from its start to its end, with its callee", () => {
		expect.assertions(1);

		expect(reportsFor("<p>{{ format() }}</p>")).toStrictEqual([
			{
				data: { callee: "format" },
				loc: { end: { column: 14, line: 1 }, start: { column: 6, line: 1 } },
				messageId: "methodCall"
			}
		]);
	});

	it("names the components in which the call is a method, when it is not one in each", () => {
		expect.assertions(1);

		expect(reportsFor("{{ title() }}")).toMatchObject([
			{ data: { callee: "title", components: "`Second`" }, messageId: "methodCallInComponents" }
		]);
	});

	it("reports nothing for a signal read", () => {
		expect.assertions(1);

		expect(reportsFor("{{ label() }}")).toStrictEqual([]);
	});
});
