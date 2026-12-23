import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { declaredClass } from "./declared-class";

/** For each `name;` statement of `code`, the first line of the class the name refers to. */
function classes(...code: string[]): (string | null)[] {
	return visitCode<string | null>(lines(...code), "index.ts", (context, collect) => ({
		ExpressionStatement(node) {
			if (node.expression.type !== "Identifier") {
				return;
			}

			const declaration = declaredClass(context.sourceCode, node.expression);
			if (declaration === null) {
				collect(null);

				return;
			}

			collect(context.sourceCode.getText(declaration).split("\n")[0] ?? null);
		}
	}));
}

describe(declaredClass, () => {
	describe("when the name is bound to a class declaration of the file", () => {
		it("returns the class declared before the name is read", () => {
			expect.assertions(1);

			expect(classes("class Users {}", "Users;")).toStrictEqual(["class Users {}"]);
		});

		it("returns the class declared after the name is read", () => {
			expect.assertions(1);

			expect(classes("Users;", "class Users extends Base {}")).toStrictEqual(["class Users extends Base {}"]);
		});

		it("returns an exported class", () => {
			expect.assertions(1);

			expect(classes("export class Users {}", "Users;")).toStrictEqual(["class Users {}"]);
		});

		it("returns the class of the nearest scope", () => {
			expect.assertions(1);

			const found = classes(
				"class Users {}",
				"function build(): void {",
				"\tclass Users extends Base {}",
				"\tUsers;",
				"}"
			);

			expect(found).toStrictEqual(["class Users extends Base {}"]);
		});
	});

	describe("when the name is bound to anything else", () => {
		it.each([
			["an import", 'import { Users } from "./users";'],
			["a variable that holds a class", "const Users = class {};"],
			["a function", "function Users(): void {}"],
			["nothing", ""]
		])("returns null for %s", (_, declaration) => {
			expect.assertions(1);

			expect(classes(declaration, "Users;")).toStrictEqual([null]);
		});
	});
});
