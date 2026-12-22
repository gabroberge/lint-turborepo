import { describe, expect, it } from "vitest";

import type { ModuleMetadata } from "../model/module-metadata";
import { unresolvedMetadata } from "../policy/unresolved-metadata";
import { metadataOf } from "../testing/metadata-of";
import { plainMetadata } from "../testing/plain-metadata";
import { readProbes } from "../testing/read-probes";
import { referenceTo } from "../testing/reference-to";
import { objectMetadata } from "./object-metadata";

const IMPORT = 'import { DatabaseModule, UsersController, UsersService } from "./imported";';

/** The metadata of the object assigned to `probe`, reduced to the model. */
function metadata(object: string): ModuleMetadata | undefined {
	const [found] = readProbes([IMPORT, `probe = ${object};`], (sourceCode, expression) => {
		if (expression.type !== "ObjectExpression") {
			throw new Error("objectMetadata reads an object literal");
		}

		return plainMetadata(objectMetadata(sourceCode, expression));
	});

	return found;
}

describe(objectMetadata, () => {
	describe("when every key of the object is static", () => {
		it("reads the four arrays", () => {
			expect.assertions(1);

			const found = metadata(
				"{ imports: [DatabaseModule], controllers: [UsersController], providers: [UsersService], exports: [UsersService] }"
			);

			expect(found).toStrictEqual(
				metadataOf({
					controllers: [referenceTo("UsersController")],
					exports: [referenceTo("UsersService")],
					imports: [referenceTo("DatabaseModule")],
					providers: [referenceTo("UsersService")]
				})
			);
		});

		it("reads an array that is not set as a resolved empty list", () => {
			expect.assertions(1);

			expect(metadata("{ module: UsersModule, global: true }")).toStrictEqual(metadataOf());
		});

		it("marks one array that cannot be read unresolved and reads the others", () => {
			expect.assertions(1);

			expect(metadata("{ imports: sharedImports, providers: [UsersService] }")).toStrictEqual({
				...metadataOf({ providers: [referenceTo("UsersService")] }),
				imports: { entries: [], resolved: false }
			});
		});

		it("keeps the readable entries of an array with a spread", () => {
			expect.assertions(1);

			expect(metadata("{ providers: [...baseProviders, UsersService] }")?.providers).toStrictEqual({
				entries: [referenceTo("UsersService")],
				resolved: false
			});
		});
	});

	describe("when a property may set any array", () => {
		it.each([
			["a spread", "{ ...shared, providers: [UsersService] }"],
			["a computed key", "{ [key]: [UsersService] }"],
			["an accessor", "{ get providers() { return [UsersService]; } }"]
		])("marks the four arrays unresolved for %s", (_, object) => {
			expect.assertions(1);

			expect(metadata(object)).toStrictEqual(unresolvedMetadata());
		});
	});
});
