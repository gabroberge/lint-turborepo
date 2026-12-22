import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";

import { readText } from "./read-text";

describe(readText, () => {
	it("reads the text of a file", () => {
		expect.assertions(1);

		const text = withTemporaryDirectory(tmpdir(), { "card.html": "<p></p>" }, (directory) =>
			readText(`${directory}/card.html`)
		);

		expect(text).toBe("<p></p>");
	});

	it("gives nothing for a file that does not exist", () => {
		expect.assertions(1);

		expect(readText("/missing/card.html")).toBeUndefined();
	});

	it("gives nothing for a directory", () => {
		expect.assertions(1);

		expect(readText(tmpdir())).toBeUndefined();
	});
});
