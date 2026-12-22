import { existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname } from "node:path";
import { describe, expect, it } from "vitest";

import { withTemporaryDirectory } from "./with-temporary-directory";

describe(withTemporaryDirectory, () => {
	it("creates the directory inside the parent", () => {
		expect.assertions(1);

		expect(withTemporaryDirectory(tmpdir(), {}, (directory) => dirname(directory))).toBe(tmpdir());
	});

	it("writes the files, with the directories of their paths", () => {
		expect.assertions(1);

		const read = withTemporaryDirectory(tmpdir(), { "src/app/card.html": "<p></p>" }, (directory) =>
			readFileSync(`${directory}/src/app/card.html`, "utf8")
		);

		expect(read).toBe("<p></p>");
	});

	it("removes the directory afterwards", () => {
		expect.assertions(1);

		const created = withTemporaryDirectory(tmpdir(), { "card.html": "" }, (directory) => directory);

		expect(existsSync(created)).toBe(false);
	});

	it("removes the directory when the callback throws", () => {
		expect.assertions(2);

		let created = "";
		const run = (): void => {
			withTemporaryDirectory(tmpdir(), {}, (directory) => {
				created = directory;

				throw new Error("failed");
			});
		};

		expect(run).toThrow("failed");
		expect(existsSync(created)).toBe(false);
	});
});
