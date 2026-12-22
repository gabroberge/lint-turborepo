import { lines, withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { emittedMetadata } from "../../../testing/nest-runtime/emitted-metadata";
import { fixtureDir } from "../testing/fixture-dir";

const FORMS = join(fixtureDir, "emitted/forms.ts");

/**
 * A facade that imports an interface without `type`. The compiler options of
 * this repository refuse that import in a fixture file, so it is written here.
 */
const VALUE_IMPORTED_INTERFACE = {
	"facade.ts": lines(
		'import { Injectable } from "@nestjs/common";',
		'import { UsersPort } from "./ports";',
		"@Injectable()",
		"export class ValueImportedInterfaceParameter {",
		"	constructor(public readonly users: UsersPort) {}",
		"}"
	),
	"ports.ts": "export interface UsersPort {}\n"
};

describe("metadata tsc emits for the type of an injection site", { timeout: 60_000 }, () => {
	const metadata = emittedMetadata(FORMS);
	const withoutNullChecks = emittedMetadata(FORMS, { strictNullChecks: false });

	describe("the design:paramtypes of a constructor, under strict options", () => {
		it.each([
			["[Dep]", "ClassParameter"],
			["[AbstractDep]", "AbstractClassParameter"],
			["[Gen]", "GenericClassParameter"],
			["[Object]", "ImportedInterfaceParameter"],
			["[Object]", "LocalInterfaceParameter"],
			["[Object]", "ClassAliasParameter"],
			["[Object]", "WrapperAliasParameter"],
			["[Object]", "ClassUnionParameter"],
			["[Object]", "IntersectionParameter"],
			["[Object]", "NullableClassParameter"],
			["[Object]", "UndefinedClassParameter"],
			["[Object]", "AnyParameter"],
			["[Object]", "UnknownParameter"],
			["[Object]", "UnannotatedParameter"],
			["[Object]", "ObjectLiteralParameter"],
			["[Number]", "NumberParameter"],
			["[String]", "StringParameter"],
			["[String]", "StringLiteralParameter"],
			["[Function]", "FunctionTypeParameter"],
			["[Array]", "ArrayParameter"],
			["[Array]", "TupleParameter"],
			["[Function]", "TypeOnlyImportParameter"]
		])("is %s for %s", (types, className) => {
			expect.assertions(1);

			expect(metadata[className]).toBe(types);
		});

		it("is [Object] for an interface imported without `type`", () => {
			expect.assertions(1);

			const emitted = withTemporaryDirectory(join(fixtureDir, "emitted"), VALUE_IMPORTED_INTERFACE, (directory) =>
				emittedMetadata(join(directory, "facade.ts"))
			);

			expect(emitted).toStrictEqual({ ValueImportedInterfaceParameter: "[Object]" });
		});
	});

	describe("the design:paramtypes of a constructor, without strictNullChecks", () => {
		it("is the class for a class beside null or undefined", () => {
			expect.assertions(1);

			expect(withoutNullChecks).toMatchObject({
				NullableClassParameter: "[Dep]",
				UndefinedClassParameter: "[Dep]"
			});
		});
	});

	describe("the design:type of a decorated property", () => {
		it("is emitted as a constructor parameter is", () => {
			expect.assertions(1);

			expect(metadata).toMatchObject({
				ClassAliasProperty: "Object",
				ClassProperty: "Dep",
				InterfaceProperty: "Object",
				TypeOnlyImportProperty: "Function"
			});
		});
	});
});
