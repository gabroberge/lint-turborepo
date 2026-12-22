import { recordingContext } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { templateContexts } from "../testing/template-contexts";
import { reportDeprecatedUses } from "./report-deprecated-uses";

/** What `reportDeprecatedUses` reports for `template`, linted as the template file the fixture's `First` and `Second` components share. */
function reportsFor(template: string): unknown[] {
	const sourceCode = { getLocFromIndex: (index: number) => ({ column: index, line: 1 }), text: template };
	const { context, reports } = recordingContext(sourceCode);

	reportDeprecatedUses(context, templateContexts("shared.html", template));

	return reports;
}

describe(reportDeprecatedUses, { timeout: 60_000 }, () => {
	it("reports a deprecated API from the start to the end of its name, with its reason", () => {
		expect.assertions(1);

		expect(reportsFor("<p>{{ heading }}</p>")).toStrictEqual([
			{
				data: { api: "`heading`", components: "`First`, `Second`", reason: "Use `title` instead." },
				loc: { end: { column: 13, line: 1 }, start: { column: 6, line: 1 } },
				messageId: "deprecatedWithReason"
			}
		]);
	});

	it("reports without a reason a deprecation that gives none", () => {
		expect.assertions(1);

		expect(reportsFor("{{ legacy }}")).toMatchObject([
			{ data: { api: "`legacy`", reason: "" }, messageId: "deprecated" }
		]);
	});

	it("names the components in which the API is deprecated, when it is not in each", () => {
		expect.assertions(1);

		expect(reportsFor("{{ label }}{{ old }}")).toMatchObject([
			{ data: { api: "`label`", components: "`First`" }, messageId: "deprecatedWithReasonInComponents" },
			{ data: { api: "`old`", components: "`Second`" }, messageId: "deprecatedInComponents" }
		]);
	});

	it("reports nothing for a template that uses no deprecated API", () => {
		expect.assertions(1);

		expect(reportsFor("{{ title }}")).toStrictEqual([]);
	});
});
