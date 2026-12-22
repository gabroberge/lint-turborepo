import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { emittedMetadata } from "./emitted-metadata";
import { runtimeFixturesDir } from "./runtime-fixtures-dir";

const GREETER = join(runtimeFixturesDir, "greeter/greeter.service.ts");

describe(emittedMetadata, () => {
	describe("with the options of a Nest build", () => {
		it("gives the constructor types of each decorated class of the file", () => {
			expect.assertions(1);

			expect(emittedMetadata(GREETER)).toStrictEqual({ GreeterService: "[Clock]" });
		});
	});

	describe("when an option is overridden", () => {
		it("compiles with it", () => {
			expect.assertions(1);

			expect(emittedMetadata(GREETER, { emitDecoratorMetadata: false })).toStrictEqual({});
		});
	});
});
