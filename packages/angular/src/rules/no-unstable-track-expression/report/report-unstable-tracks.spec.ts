import { recordingContext } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { fixtureContexts } from "../../../testing/fixture-contexts";
import { fixtureProject } from "../testing/fixture-project";
import { reportUnstableTracks } from "./report-unstable-tracks";

/** What `reportUnstableTracks` reports for `template`, linted as the template file the fixture's `First` and `Second` components share. */
function reportsFor(template: string): unknown[] {
	const sourceCode = { getLocFromIndex: (index: number) => ({ column: index, line: 1 }), text: template };
	const { context, reports } = recordingContext(sourceCode);

	reportUnstableTracks(context, fixtureContexts(fixtureProject, "shared.html", template));

	return reports;
}

describe(reportUnstableTracks, { timeout: 60_000 }, () => {
	it("reports a new identity from the start to the end of the literal", () => {
		expect.assertions(1);

		expect(reportsFor("@for (item of items; track [item.id]) {}")).toStrictEqual([
			{
				data: { components: "`First`, `Second`", kind: "array literal" },
				loc: { end: { column: 36, line: 1 }, start: { column: 27, line: 1 } },
				messageId: "newIdentity"
			}
		]);
	});

	it("names the components in which the track is a function that is not called", () => {
		expect.assertions(1);

		expect(reportsFor("@for (item of items; track key) {}")).toMatchObject([
			{
				data: { components: "`First`", type: "(item: { id: number; }) => number" },
				messageId: "constantKeyInComponents"
			}
		]);
	});

	it("reports nothing for a track on a property", () => {
		expect.assertions(1);

		expect(reportsFor("@for (item of items; track item.id) {}")).toStrictEqual([]);
	});
});
