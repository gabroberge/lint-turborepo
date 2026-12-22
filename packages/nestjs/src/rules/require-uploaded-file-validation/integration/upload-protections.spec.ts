import { describe, expect, it } from "vitest";

import { runFixture } from "../../../testing/nest-runtime/run-fixture";
import { fixtureDir } from "../testing/fixture-dir";

describe("protections of an uploaded file", () => {
	describe("when a file larger than the limit of the protected routes is posted to each route", () => {
		it("is rejected at reception by limits.fileSize, after reception by a validator, and accepted otherwise", () => {
			expect.assertions(1);

			const run = runFixture(fixtureDir, { compiler: "tsc", format: "esm" });

			expect(run).toStrictEqual({
				status: 0,
				stderr: "",
				stdout: [
					"unprotected: 201",
					"empty-pipe: 201",
					"reception-limit: 413",
					"size-validator: the pipes are given 65536 bytes",
					"size-validator: 400",
					"size-builder: 400",
					"type-builder: 400",
					"files-count: 201",
					"files-limit: 413",
					"class-level: 413",
					"inherited: 413",
					""
				].join("\n")
			});
		});
	});
});
