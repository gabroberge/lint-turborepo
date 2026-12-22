import { recordingContext } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { templateContexts } from "../testing/template-contexts";
import { reportPlusOperands } from "./report-plus-operands";

/** What `reportPlusOperands` reports for `template`, linted as the template file the fixture's `First` and `Second` components share. */
function reportsFor(template: string): unknown[] {
	const sourceCode = { getLocFromIndex: (index: number) => ({ column: index, line: 1 }), text: template };
	const { context, reports } = recordingContext(sourceCode);

	reportPlusOperands(context, templateContexts("shared.html", template));

	return reports;
}

describe(reportPlusOperands, { timeout: 60_000 }, () => {
	it("names the components in which the operand is poor, when it is not in each", () => {
		expect.assertions(1);

		expect(reportsFor("<p>{{ 'Order: ' + value }}</p>")).toStrictEqual([
			{
				data: {
					components: "`First`",
					remedy: "read a property or format the value",
					renders: "`[object Object]`",
					type: "Order"
				},
				loc: { end: { column: 23, line: 1 }, start: { column: 18, line: 1 } },
				messageId: "poorOperandInComponents"
			}
		]);
	});

	it("reports nothing for a template whose operands make unambiguous operations", () => {
		expect.assertions(1);

		expect(reportsFor("<p>{{ 'a' + 1 }}</p>")).toStrictEqual([]);
	});
});
