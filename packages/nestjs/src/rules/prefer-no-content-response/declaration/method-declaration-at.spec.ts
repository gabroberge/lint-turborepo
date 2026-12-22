import { sourceFrom } from "@gabroberge/typescript-ast";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { methodDeclarationAt } from "./method-declaration-at";

const text = [
	"class UsersController {",
	"\tusers = new Users();",
	"\t@Delete(route)",
	"\tasync remove(id: string): Promise<void> {",
	"\t\tawait this.users.erase(id);",
	"\t}",
	'\t"quoted"() {}',
	"\t[computed]() {}",
	"\tget count() {",
	"\t\treturn 0;",
	"\t}",
	"}",
	""
].join("\n");
const file = sourceFrom(ts, text);

/** The text of the name of the method named where `needle` starts, or `null`. */
function methodAt(needle: string): string | null {
	return methodDeclarationAt(ts, file, text.indexOf(needle))?.name.getText(file) ?? null;
}

describe(methodDeclarationAt, () => {
	describe("when a method is named at the offset", () => {
		it.each([
			["a decorated async method", "remove", "remove"],
			["a method named by a string", '"quoted"', '"quoted"'],
			["a method with a computed name, from its expression", "computed", "[computed]"]
		])("gives %s", (_, needle, name) => {
			expect.assertions(1);

			expect(methodAt(needle)).toBe(name);
		});
	});

	describe("when no method is named at the offset", () => {
		it.each([
			["the decorator of a method", "Delete"],
			["a parameter", "id: string"],
			["the body of a method", "erase"],
			["a property", "users ="],
			["an accessor", "count"]
		])("gives null for %s", (_, needle) => {
			expect.assertions(1);

			expect(methodAt(needle)).toBeNull();
		});
	});
});
