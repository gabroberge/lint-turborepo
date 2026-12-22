import { recordingContext } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { TemplateContext } from "./compiler/template-context";
import { templateFileContexts } from "./compiler/template-file-contexts";
import type { FindingReport } from "./report-component-findings";
import { reportComponentFindings } from "./report-component-findings";
import { fixtureProgram } from "./testing/fixture-program";
import { propertyReads } from "./testing/property-reads";
import { workspaceFixture } from "./testing/workspace-fixture";

const fix = (): null => null;

/** What is reported for the property reads of the shared template found in `components`, each described by `report`. */
function reportsFor(components: readonly string[], report: Partial<FindingReport>): unknown[] {
	const sourceCode = { getLocFromIndex: (index: number) => ({ column: index, line: 1 }) };
	const { context, reports } = recordingContext(sourceCode);

	reportComponentFindings(
		context,
		sharedContexts(),
		(template) => propertyReads(template.nodes).filter(() => components.includes(template.component)),
		(read) => ({ messageId: "read", span: read.sourceSpan, ...report })
	);

	return reports;
}

/** The contexts of the template file the fixture's `First` and `Second` components share. */
function sharedContexts(): TemplateContext[] {
	return templateFileContexts(fixtureProgram(), `${workspaceFixture}/app/shared.html`) ?? [];
}

describe(reportComponentFindings, { timeout: 60_000 }, () => {
	it("reports a finding of every component over its span, with the components as data", () => {
		expect.assertions(1);

		expect(reportsFor(["First", "Second"], { data: { name: "title" } })).toStrictEqual([
			{
				data: { components: "`First`, `Second`", name: "title" },
				loc: { end: { column: 11, line: 1 }, start: { column: 6, line: 1 } },
				messageId: "read"
			}
		]);
	});

	it("reports a finding of only some components with the message that names them", () => {
		expect.assertions(1);

		expect(reportsFor(["Second"], {})).toMatchObject([
			{ data: { components: "`Second`" }, messageId: "readInComponents" }
		]);
	});

	it("gives the fix of a finding of every component", () => {
		expect.assertions(1);

		expect(reportsFor(["First", "Second"], { fix })).toMatchObject([{ fix, messageId: "read" }]);
	});

	it("leaves out the fix of a finding of only some components", () => {
		expect.assertions(1);

		const [report] = reportsFor(["Second"], { fix });

		expect(report).not.toHaveProperty("fix");
	});

	it("reports nothing when nothing is found", () => {
		expect.assertions(1);

		expect(reportsFor([], {})).toStrictEqual([]);
	});
});
