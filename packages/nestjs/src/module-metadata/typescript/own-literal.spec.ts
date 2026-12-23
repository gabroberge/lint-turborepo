import ts from "typescript";
import { describe, expect, it } from "vitest";

import { readerOf } from "../../testing/reader-of";
import { typedCode } from "../../testing/typed-code";
import { ownLiteral } from "./own-literal";

const source = typedCode(
	"class OtherModule {}",
	"declare function build(): unknown;",
	"export class DatabaseModule {",
	"	static byName = { module: DatabaseModule, providers: [] };",
	"	static byThis = { module: this, providers: [] };",
	"	static wrapped = ({ module: DatabaseModule } as unknown);",
	"	static forOther = { module: OtherModule };",
	"	static withoutModule = { providers: [] };",
	"	static notObject = build();",
	"}"
);
const reader = readerOf(source);

/** Whether the value of the static property `name` is a metadata object of the class itself. */
function isOwn(name: string): boolean {
	const declaration = moduleClass();
	const property = declaration.members.find(
		(member) => ts.isPropertyDeclaration(member) && member.name.getText() === name
	);
	if (property === undefined || !ts.isPropertyDeclaration(property) || property.initializer === undefined) {
		throw new Error(`DatabaseModule has no static property ${name}`);
	}

	return ownLiteral(reader, declaration, property.initializer) !== null;
}

/** The class `DatabaseModule` of the source. */
function moduleClass(): ts.ClassDeclaration {
	const declaration = source.declarationOf("DatabaseModule");
	if (!ts.isClassDeclaration(declaration)) {
		throw new Error("expected a class");
	}

	return declaration;
}

describe(ownLiteral, () => {
	describe("when the object names the class itself as its module", () => {
		it.each([
			["by its name", "byName"],
			["as this", "byThis"],
			["under a wrapper", "wrapped"]
		])("gives the object that names the class %s", (_, name) => {
			expect.assertions(1);

			expect(isOwn(name)).toBe(true);
		});
	});

	describe("when the expression is not a metadata object of the class", () => {
		it.each([
			["an object for another class", "forOther"],
			["an object without module", "withoutModule"],
			["an expression that is not an object", "notObject"]
		])("returns null for %s", (_, name) => {
			expect.assertions(1);

			expect(isOwn(name)).toBe(false);
		});

		it("returns null for a bare return", () => {
			expect.assertions(1);

			expect(ownLiteral(reader, moduleClass(), null)).toBeNull();
		});
	});
});
