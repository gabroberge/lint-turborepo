import { offsetPosition } from "@gabroberge/oxlint-estree";
import { recordingContext } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { hostCall } from "../testing/host-call";
import { reportTemplateFileCall } from "./report-template-file-call";

describe(reportTemplateFileCall, () => {
	it("reports the call where the template file writes it", () => {
		expect.assertions(1);

		const text = "<p>\n\t{{ format(1) }}</p>";
		const getLocFromIndex = (index: number): { column: number; line: number } => {
			const { column, line } = offsetPosition(text, index);

			return { column: column - 1, line };
		};
		const { context, reports } = recordingContext({ getLocFromIndex, text });

		reportTemplateFileCall(context, hostCall(text).call);

		expect(reports).toStrictEqual([
			{
				data: { callee: "format" },
				loc: { end: { column: 13, line: 2 }, start: { column: 4, line: 2 } },
				messageId: "methodCall"
			}
		]);
	});
});
