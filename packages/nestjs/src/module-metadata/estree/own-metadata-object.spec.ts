import { returnedExpressions } from "@gabroberge/oxlint-estree";
import { describe, expect, it } from "vitest";

import { visitStaticFunctions } from "../testing/visit-static-functions";
import { ownMetadataObject } from "./own-metadata-object";

/** Whether what the static `forRoot` of `DatabaseModule` returns is a metadata object of that class. */
function isOwn(returned: string, ...before: string[]): boolean | undefined {
	const code = [...before, "class DatabaseModule {", `\tstatic forRoot() { return ${returned}; }`, "}"];
	const [found] = visitStaticFunctions(code, (sourceCode, moduleClass, method) => {
		const [expression = null] = returnedExpressions(method);

		return ownMetadataObject(sourceCode, moduleClass, expression) !== null;
	});

	return found;
}

describe(ownMetadataObject, () => {
	describe("when the object names the class as its module", () => {
		it.each([
			["the class name", "{ module: DatabaseModule, providers: [] }"],
			["this", "{ module: this, providers: [] }"],
			["the class name under a wrapper", "({ module: DatabaseModule } satisfies DynamicModule)"],
			["the class name after a spread", "{ ...base, module: DatabaseModule }"]
		])("returns the object for %s", (_, returned) => {
			expect.assertions(1);

			expect(isOwn(returned)).toBe(true);
		});
	});

	describe("when the expression is not metadata of the class", () => {
		it.each([
			["an object for another class", "{ module: OtherModule, providers: [] }"],
			["an object without a module", "{ providers: [] }"],
			["an object with a computed module key", '{ ["module"]: DatabaseModule }'],
			["a call", "buildModule(DatabaseModule)"],
			["a bare return", ""]
		])("returns null for %s", (_, returned) => {
			expect.assertions(1);

			expect(isOwn(returned)).toBe(false);
		});

		it("returns null for a name that shadows the class", () => {
			expect.assertions(1);

			const [found] = visitStaticFunctions(
				[
					"class DatabaseModule {",
					"\tstatic forRoot(DatabaseModule: Type) { return { module: DatabaseModule }; }",
					"}"
				],
				(sourceCode, moduleClass, method) => {
					const [expression = null] = returnedExpressions(method);

					return ownMetadataObject(sourceCode, moduleClass, expression);
				}
			);

			expect(found).toBeNull();
		});
	});
});
