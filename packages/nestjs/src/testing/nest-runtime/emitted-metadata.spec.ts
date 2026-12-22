import { lines, withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { emittedMetadata } from "./emitted-metadata";
import { runtimeFixturesDir } from "./runtime-fixtures-dir";

const GREETER = join(runtimeFixturesDir, "greeter/greeter.service.ts");

/** A class with a decorated constructor parameter, each parameter on its own line, and a decorated method. */
const WRAPPED_PARAMETERS = {
	"wrapped.ts": lines(
		"declare const Mark: ParameterDecorator;",
		"declare const Track: MethodDecorator;",
		"class Dep {}",
		"class Other {}",
		"export class Wrapped {",
		"	constructor(",
		"		@Mark public readonly dep: Dep,",
		"		public readonly other: Other",
		"	) {}",
		"	@Track",
		"	run(): void {}",
		"}"
	)
};

describe(emittedMetadata, () => {
	describe("with the options of a Nest build", () => {
		it("gives the constructor types of each decorated class of the file", () => {
			expect.assertions(1);

			expect(emittedMetadata(GREETER)).toStrictEqual({ GreeterService: "[Clock]" });
		});

		it("gives on one line the types tsc writes on several, and leaves out those of a method", () => {
			expect.assertions(1);

			const emitted = withTemporaryDirectory(runtimeFixturesDir, WRAPPED_PARAMETERS, (directory) =>
				emittedMetadata(join(directory, "wrapped.ts"))
			);

			expect(emitted).toStrictEqual({ Wrapped: "[Dep, Other]" });
		});
	});

	describe("when an option is overridden", () => {
		it("compiles with it", () => {
			expect.assertions(1);

			expect(emittedMetadata(GREETER, { emitDecoratorMetadata: false })).toStrictEqual({});
		});
	});
});
