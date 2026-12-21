import { recordingContext, stringLiteral } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { hostTemplate } from "../testing/host-template";
import { reportMethodCalls } from "./report-method-calls";

/** The callee of each report of the method calls of `template`, reported on the whole template. */
function reportedCallees(template: string): unknown[] {
	const { context, reports } = recordingContext();
	const { calls, scope } = hostTemplate(template);
	const source = { kind: "inline", node: stringLiteral(template), start: null, text: template } as const;

	reportMethodCalls(context, source, { bound: scope.bound, calls }, scope);

	return reports.map((report) => (report as { data: { callee: string } }).data.callee);
}

describe(reportMethodCalls, () => {
	it("reports each method call", () => {
		expect.assertions(1);

		expect(reportedCallees("{{ format() }} {{ make().count() }}")).toStrictEqual([
			"format",
			"make().count",
			"make"
		]);
	});

	it("reports nothing for signal reads and callees of unknown type", () => {
		expect.assertions(1);

		expect(reportedCallees("{{ title() }} {{ missing() }}")).toStrictEqual([]);
	});

	it("types the template names of the calls it is given", () => {
		expect.assertions(1);

		expect(reportedCallees("@let current = store; {{ current.count() }}")).toStrictEqual(["current.count"]);
	});
});
