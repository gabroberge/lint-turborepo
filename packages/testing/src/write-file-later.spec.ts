import { readFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";

import { withTemporaryDirectory } from "./with-temporary-directory";
import { writeFileLater } from "./write-file-later";

describe(writeFileLater, () => {
	it("writes the text to the file", () => {
		expect.assertions(1);

		const text = withTemporaryDirectory(tmpdir(), { "card.html": "<p></p>" }, (directory) => {
			writeFileLater(`${directory}/card.html`, "<b></b>");

			return readFileSync(`${directory}/card.html`, "utf8");
		});

		expect(text).toBe("<b></b>");
	});

	it("gives the file a later modification time than a file written now", () => {
		expect.assertions(1);

		const later = withTemporaryDirectory(tmpdir(), { "card.html": "", "other.html": "" }, (directory) => {
			writeFileLater(`${directory}/card.html`, "");

			return statSync(`${directory}/card.html`).mtimeMs - statSync(`${directory}/other.html`).mtimeMs;
		});

		expect(later).toBeGreaterThan(1000);
	});

	it("creates a file that does not exist", () => {
		expect.assertions(1);

		const text = withTemporaryDirectory(tmpdir(), {}, (directory) => {
			writeFileLater(`${directory}/card.html`, "<p></p>");

			return readFileSync(`${directory}/card.html`, "utf8");
		});

		expect(text).toBe("<p></p>");
	});
});
