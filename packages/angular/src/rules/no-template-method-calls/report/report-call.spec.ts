import { Call } from "@angular/compiler";
import type { RecordingContext } from "@gabroberge/oxlint-testing";
import { instanceOf, recordingContext, stringLiteral } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { templateCalls } from "../template/template-calls";
import { reportCall } from "./report-call";

/** A recording context whose source offsets are the columns of line 1. */
function offsetContext(): RecordingContext {
	return recordingContext({ getLocFromIndex: (index: number) => ({ column: index, line: 1 }) });
}

describe(reportCall, () => {
	const text = "<p></p>\n{{ format(total) }}";
	const call = instanceOf(templateCalls(text, "card.html").calls[0], Call);
	const node = stringLiteral("./card.html");

	it("reports a call in a template file on templateUrl, with its line and column", () => {
		expect.assertions(1);

		const { context, reports } = offsetContext();

		reportCall(context, { file: "/app/card.html", kind: "external", node, text }, call);

		expect(reports).toStrictEqual([
			{
				data: { callee: "format", column: "4", file: "card.html", line: "2" },
				messageId: "methodCallInTemplateFile",
				node
			}
		]);
	});

	it("reports a call in an inline template at its position", () => {
		expect.assertions(1);

		const { context, reports } = offsetContext();

		reportCall(context, { kind: "inline", node, start: 100, text }, call);

		expect(reports).toStrictEqual([
			{
				data: { callee: "format" },
				loc: { end: { column: 124, line: 1 }, start: { column: 111, line: 1 } },
				messageId: "methodCall"
			}
		]);
	});

	it("reports a call on the whole inline template when positions are unknown", () => {
		expect.assertions(1);

		const { context, reports } = offsetContext();

		reportCall(context, { kind: "inline", node, start: null, text }, call);

		expect(reports).toStrictEqual([{ data: { callee: "format" }, messageId: "methodCall", node }]);
	});
});
