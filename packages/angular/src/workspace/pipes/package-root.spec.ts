import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";

import { packageRoot } from "./package-root";

const FILES = { "library/package.json": "{}", "library/types/index.d.ts": "" };

/** The package root of a file of a temporary directory holding `FILES`, as a path in that directory. */
function rootOf(file: string): string | undefined {
	return withTemporaryDirectory(tmpdir(), FILES, (directory) =>
		packageRoot(`${directory}/${file}`)?.slice(directory.length + 1)
	);
}

describe(packageRoot, () => {
	it("gives the directory of a file next to a package.json", () => {
		expect.assertions(1);

		expect(rootOf("library/index.d.ts")).toBe("library");
	});

	it("gives the nearest directory above a file that has a package.json", () => {
		expect.assertions(1);

		expect(rootOf("library/types/index.d.ts")).toBe("library");
	});

	it("gives nothing for a file no package holds", () => {
		expect.assertions(1);

		expect(packageRoot("/index.d.ts")).toBeNull();
	});
});
