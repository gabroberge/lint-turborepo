import { describe, expect, it } from "vitest";

import { runFixture } from "../../../testing/nest-runtime/run-fixture";
import { fixtureDir } from "../testing/fixture-dir";

describe("shutdown of a compiled testing module", () => {
	describe("when the script leaves one module open, closes one, and closes the application of a third", () => {
		it("destroys the providers of the closed module and of the closed application only", () => {
			expect.assertions(1);

			const run = runFixture(fixtureDir, { compiler: "tsc", format: "esm" });

			expect(run).toStrictEqual({
				status: 0,
				stderr: "",
				stdout: [
					"module left open: connection open",
					"module closed: connection closed",
					"init() gives the application: true",
					"application closed: connection closed",
					""
				].join("\n")
			});
		});
	});
});
