import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { emittedMetadata } from "../../../testing/nest-runtime/emitted-metadata";
import { fixtureDir } from "../testing/fixture-dir";

describe("design:paramtypes tsc emits for a constructor", { timeout: 60_000 }, () => {
	const metadata = emittedMetadata(join(fixtureDir, "emitted/classes.ts"));

	describe("when neither the class nor a constructor parameter has a decorator", () => {
		it.each([
			["a class without any decorator", "Undecorated"],
			["a class with a decorated method", "MethodDecorated"],
			["a subclass of a decorated class without its own constructor", "InheritingUndecorated"],
			["a subclass of a decorated class with its own constructor", "OwnConstructorUndecorated"]
		])("is not emitted for %s", (_, className) => {
			expect.assertions(1);

			expect(metadata[className]).toBeUndefined();
		});
	});

	describe("when the class has a decorator", () => {
		it.each([
			["@Injectable()", "ClassDecorated"],
			["a decorator that is not one of Nest", "AnyClassDecorator"]
		])("is emitted under %s", (_, className) => {
			expect.assertions(1);

			expect(metadata[className]).toBe("[Dep]");
		});
	});

	describe("when a constructor parameter has a decorator", () => {
		it.each([
			["a decorator on every parameter", "EveryParameterDecorated"],
			["a decorator on one parameter alone", "OneParameterDecorated"]
		])("is emitted for every parameter with %s", (_, className) => {
			expect.assertions(1);

			expect(metadata[className]).toBe("[Dep, Other]");
		});
	});
});
