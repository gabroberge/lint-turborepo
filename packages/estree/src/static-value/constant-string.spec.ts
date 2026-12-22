import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { constantString } from "./constant-string";

/** The constant string of the expression each `read(…)` call of `code` receives, in source order. */
function strings(...code: string[]): (string | null)[] {
	return visitCode<string | null>(lines(...code), "index.ts", (context, collect) => ({
		CallExpression(node) {
			const [argument] = node.arguments;
			if (node.callee.type !== "Identifier" || node.callee.name !== "read" || argument === undefined) {
				return;
			}

			if (argument.type === "SpreadElement") {
				return;
			}

			collect(constantString(context.sourceCode, argument));
		}
	}));
}

describe(constantString, () => {
	describe("when the expression is written as a string", () => {
		it.each([
			["a string literal", 'read("users");'],
			["a template literal without interpolation", "read(`users`);"],
			["a string literal behind transparent wrappers", 'read(("users" as const)!);']
		])("returns the string of %s", (_, code) => {
			expect.assertions(1);

			expect(strings(code)).toStrictEqual(["users"]);
		});
	});

	describe("when the expression is built from constants of the file", () => {
		it.each([
			["a const", ['const USERS = "users";', "read(USERS);"], "users"],
			["a const behind `as const`", ['const USERS = "users" as const;', "read(USERS);"], "users"],
			["a const initialized with another const", ['const A = "users";', "const B = A;", "read(B);"], "users"],
			["a template that interpolates a const", ['const USERS = "users";', "read(`${USERS}/:id`);"], "users/:id"],
			["a concatenation of a const", ['const USERS = "users";', 'read(USERS + "/:id");'], "users/:id"],
			[
				"a chain of concatenations",
				['const API = "api";', 'const USERS = "users";', 'read(API + "/" + USERS);'],
				"api/users"
			],
			[
				"a const built from a template and a concatenation",
				['const API = "api";', "const USERS = `${API}/users`;", 'const USER = USERS + "/:id";', "read(USER);"],
				"api/users/:id"
			]
		])("returns the string of %s", (_, code, expected) => {
			expect.assertions(1);

			expect(strings(...code)).toStrictEqual([expected]);
		});
	});

	describe("when a part of the expression is not a constant string of the file", () => {
		it.each([
			["an imported name", ['import { USERS } from "./paths";', "read(USERS);"]],
			["an enum member", ['enum Path { Users = "users" }', "read(Path.Users);"]],
			["an object member", ['const PATHS = { users: "users" };', "read(PATHS.users);"]],
			["a call", ["read(path());"]],
			["a let", ['let users = "users";', "read(users);"]],
			["a const that is not a string", ["const VERSION = 1;", "read(VERSION);"]],
			["a const declared after the read", ["read(USERS);", 'const USERS = "users";']],
			["a const initialized with itself", ["const USERS: string = USERS;", "read(USERS);"]],
			["a template that interpolates an import", ['import { ID } from "./paths";', "read(`users/${ID}`);"]],
			["a concatenation with an import", ['import { ID } from "./paths";', 'read("users/" + ID);']],
			["a concatenation with a number", ['read("v" + 1);']],
			["an operator other than `+`", ['read("users" - "teams");']],
			["an undeclared name", ["read(USERS);"]]
		])("returns null for %s", (_, code) => {
			expect.assertions(1);

			expect(strings(...code)).toStrictEqual([null]);
		});

		it("returns null for a parameter", () => {
			expect.assertions(1);

			expect(strings("function register(users: string): void {", "\tread(users);", "}")).toStrictEqual([null]);
		});
	});
});
