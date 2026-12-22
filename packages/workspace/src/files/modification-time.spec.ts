import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { utimesSync } from "node:fs";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";

import { modificationTime } from "./modification-time";

describe(modificationTime, () => {
	it("gives when the file was last modified", () => {
		expect.assertions(1);

		const modified = withTemporaryDirectory(tmpdir(), { "card.html": "" }, (directory) => {
			utimesSync(`${directory}/card.html`, new Date(1000), new Date(2000));

			return modificationTime(`${directory}/card.html`);
		});

		expect(modified).toBe(2000);
	});

	it("gives -1 for a file that does not exist", () => {
		expect.assertions(1);

		expect(modificationTime("/missing/card.html")).toBe(-1);
	});
});
