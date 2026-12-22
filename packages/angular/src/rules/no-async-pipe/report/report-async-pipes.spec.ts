import { recordingContext } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { templateContexts } from "../testing/template-contexts";
import { reportAsyncPipes } from "./report-async-pipes";

/** What `reportAsyncPipes` reports for `template`, linted as the template file `name` of the fixture project. */
function reportsFor(name: string, template: string): unknown[] {
	const sourceCode = { getLocFromIndex: (index: number) => ({ column: index, line: 1 }), text: template };
	const { context, reports } = recordingContext(sourceCode);

	reportAsyncPipes(context, templateContexts(name, template));

	return reports;
}

describe(reportAsyncPipes, { timeout: 60_000 }, () => {
	it("reports the pipe from the start to the end of its name", () => {
		expect.assertions(1);

		expect(reportsFor("card.html", "<p>{{ total$ | async }}</p>")).toStrictEqual([
			{
				loc: { end: { column: 20, line: 1 }, start: { column: 15, line: 1 } },
				messageId: "asyncPipe"
			}
		]);
	});

	it("names the components in which the pipe is the AsyncPipe of @angular/common, when it is not in each", () => {
		expect.assertions(1);

		expect(reportsFor("shared.html", "{{ total$ | async }}")).toMatchObject([
			{ data: { components: "`First`, `Second`" }, messageId: "asyncPipeInComponents" }
		]);
	});

	it("reports nothing for a template without the pipe", () => {
		expect.assertions(1);

		expect(reportsFor("card.html", "{{ title | uppercase }}")).toStrictEqual([]);
	});
});
