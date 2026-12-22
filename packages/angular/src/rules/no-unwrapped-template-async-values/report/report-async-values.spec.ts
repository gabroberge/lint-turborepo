import { recordingContext } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { templateContexts } from "../testing/template-contexts";
import { reportAsyncValues } from "./report-async-values";

/** What `reportAsyncValues` reports for `template`, linted as the template file the fixture's `First` and `Second` components share. */
function reportsFor(template: string): unknown[] {
	const sourceCode = { getLocFromIndex: (index: number) => ({ column: index, line: 1 }), text: template };
	const { context, reports } = recordingContext(sourceCode);

	reportAsyncValues(context, templateContexts("shared.html", template));

	return reports;
}

describe(reportAsyncValues, { timeout: 60_000 }, () => {
	it("reports nothing for a template that reads no stream", () => {
		expect.assertions(1);

		expect(reportsFor("@if (title) {} {{ title }}")).toStrictEqual([]);
	});

	it("names the components in which the value is async, when it is not in each", () => {
		expect.assertions(1);

		expect(reportsFor("{{ result }}")).toStrictEqual([
			{
				data: {
					components: "`First`",
					kind: "an observable",
					remedy: "Unwrap it before the template reads it, for example with a signal made by `toSignal()`.",
					type: "Observable<string>"
				},
				loc: { end: { column: 9, line: 1 }, start: { column: 3, line: 1 } },
				messageId: "interpolationInComponents"
			}
		]);
	});
});
