import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname } from "node:path";
import { describe, expect, it } from "vitest";

import { compiledPipePurity } from "./compiled-pipe-purity";

/** A declaration file of the installed `@angular/common`. */
const COMMON_TYPES = `${dirname(createRequire(import.meta.url).resolve("@angular/common/package.json"))}/types/common.d.ts`;

describe(compiledPipePurity, () => {
	it.each([
		["AsyncPipe", false],
		["JsonPipe", false],
		["DatePipe", true],
		["UpperCasePipe", true]
	])("reads the purity of %s in the installed @angular/common", (className, expected) => {
		expect.assertions(1);

		expect(compiledPipePurity(COMMON_TYPES, className)).toBe(expected);
	});

	it("gives nothing for a class the package does not compile as a pipe", () => {
		expect.assertions(1);

		expect(compiledPipePurity(COMMON_TYPES, "NgIf")).toBeNull();
	});

	it("gives nothing for a declaration file no package holds", () => {
		expect.assertions(1);

		expect(compiledPipePurity("/common.d.ts", "AsyncPipe")).toBeNull();
	});

	it("gives nothing for a package without compiled scripts", () => {
		expect.assertions(1);

		const purity = withTemporaryDirectory(tmpdir(), { "package.json": "{}" }, (directory) =>
			compiledPipePurity(`${directory}/index.d.ts`, "PollPipe")
		);

		expect(purity).toBeNull();
	});
});
