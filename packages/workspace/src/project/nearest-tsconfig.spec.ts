import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { tmpdir } from "node:os";
import { relative } from "node:path";
import { describe, expect, it } from "vitest";

import { nearestTsconfig } from "./nearest-tsconfig";

/** The nearest tsconfig of `directory` in a new directory holding `files`, as a path in that directory. */
function nearestIn(files: Readonly<Record<string, string>>, directory: string): string | null {
	return withTemporaryDirectory(tmpdir(), files, (root) => {
		const tsconfig = nearestTsconfig(`${root}/${directory}`);
		if (tsconfig === null) {
			return null;
		}

		return relative(root, tsconfig);
	});
}

describe(nearestTsconfig, () => {
	it("gives the tsconfig.json of the directory", () => {
		expect.assertions(1);

		const files = { "app/tsconfig.json": "{}", "tsconfig.json": "{}" };

		expect(nearestIn(files, "app")).toBe("app/tsconfig.json");
	});

	it("gives the tsconfig.json of the nearest directory above that has one", () => {
		expect.assertions(1);

		const files = { "app/views/card.html": "", "tsconfig.json": "{}" };

		expect(nearestIn(files, "app/views")).toBe("tsconfig.json");
	});

	it("leaves a tsconfig file of another name", () => {
		expect.assertions(1);

		const files = { "app/tsconfig.app.json": "{}", "tsconfig.json": "{}" };

		expect(nearestIn(files, "app")).toBe("tsconfig.json");
	});

	it("gives nothing when no directory above has one", () => {
		expect.assertions(1);

		expect(nearestIn({ "app/card.html": "" }, "app")).toBeNull();
	});
});
