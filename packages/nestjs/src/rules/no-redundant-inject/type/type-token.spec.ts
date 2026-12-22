import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { TypeToken } from "./type-token";
import { typeToken } from "./type-token";

/** The token of the type name of the property `users`, typed `UsersService` after `declarations`. */
function token(...declarations: string[]): TypeToken[] {
	const code = lines(...declarations, "class UsersFacade {", "\tusers!: UsersService;", "}");

	return visitCode<TypeToken>(code, "users.facade.ts", (context, collect) => ({
		TSTypeReference(node) {
			if (node.typeName.type === "Identifier") {
				collect(typeToken(context.sourceCode, node.typeName));
			}
		}
	}));
}

describe(typeToken, () => {
	describe("when the name is bound to a class value", () => {
		it.each([
			["a named import", 'import { UsersService } from "./users.service";'],
			["an aliased import", 'import { Users as UsersService } from "./users.service";'],
			["a default import", 'import UsersService from "./users.service";'],
			["a class declared in the file", "class UsersService {}"],
			["an abstract class declared in the file", "abstract class UsersService {}"]
		])("returns class for %s", (_, declaration) => {
			expect.assertions(1);

			expect(token(declaration)).toStrictEqual(["class"]);
		});
	});

	describe("when the file declares the name otherwise", () => {
		it.each([
			["a type-only declaration", ['import type { UsersService } from "./users.service";']],
			["an inline type specifier", ['import { type UsersService } from "./users.service";']],
			["an interface", ["interface UsersService {}"]],
			["a type alias", ["type UsersService = object;"]],
			["an interface beside a constant", ["interface UsersService {}", "const UsersService = Symbol();"]],
			["an interface beside a class", ["interface UsersService {}", "class UsersService {}"]],
			["an enum", ["enum UsersService {}"]]
		])("returns other for %s", (_, declarations) => {
			expect.assertions(1);

			expect(token(...declarations)).toStrictEqual(["other"]);
		});
	});

	describe("when the file does not declare the name", () => {
		it("returns unknown", () => {
			expect.assertions(1);

			expect(token()).toStrictEqual(["unknown"]);
		});
	});
});
