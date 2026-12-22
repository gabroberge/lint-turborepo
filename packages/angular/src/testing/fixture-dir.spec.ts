import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { fixtureDir } from "./fixture-dir";

describe(fixtureDir, () => {
	it("gives the directory of a fixture project of the package", () => {
		expect.assertions(1);

		expect(existsSync(`${fixtureDir("workspace")}/tsconfig.json`)).toBe(true);
	});
});
