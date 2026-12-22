import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { tmpdir } from "node:os";
import { relative } from "node:path";
import { describe, expect, it } from "vitest";

import { nearestFile } from "./nearest-file";

/** The nearest `package.json` of `directory` in a new directory holding `files`, as a path in that directory. */
function nearestIn(files: Readonly<Record<string, string>>, directory: string): string | null {
	return withTemporaryDirectory(tmpdir(), files, (root) => {
		const found = nearestFile(`${root}/${directory}`, "package.json");
		if (found === null) {
			return null;
		}

		return relative(root, found);
	});
}

describe(nearestFile, () => {
	describe("when a directory at or above the given one has the file", () => {
		it("gives the file of the directory itself", () => {
			expect.assertions(1);

			const files = { "package.json": "{}", "packages/mail/package.json": "{}" };

			expect(nearestIn(files, "packages/mail")).toBe("packages/mail/package.json");
		});

		it("gives the file of the nearest directory above", () => {
			expect.assertions(1);

			const files = { "package.json": "{}", "packages/mail/src/index.ts": "" };

			expect(nearestIn(files, "packages/mail/src")).toBe("package.json");
		});
	});

	describe("when no directory has the file", () => {
		it("gives nothing", () => {
			expect.assertions(1);

			expect(nearestIn({ "src/index.ts": "" }, "src")).toBeNull();
		});
	});
});
