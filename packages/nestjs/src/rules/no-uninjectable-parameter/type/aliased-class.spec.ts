import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typedCode } from "../../../testing/typed-code";
import { annotatedName } from "../testing/annotated-name";
import { aliasedClass } from "./aliased-class";

const source = typedCode(
	'import { Logger } from "@nestjs/common";',
	"class UsersService {}",
	"class Repository<Item> {",
	"	items: Item[] = [];",
	"}",
	"interface Port {}",
	"type Users = UsersService;",
	"type AllUsers = Users;",
	"type UserRepository = Repository<string>;",
	"type AppLogger = Logger;",
	"type Wrapper<Wrapped> = Wrapped;",
	"type Either = UsersService | Logger;",
	"type PortAlias = Port;",
	"type Count = number;",
	"export declare const users: Users;",
	"export declare const allUsers: AllUsers;",
	"export declare const repository: UserRepository;",
	"export declare const logger: AppLogger;",
	"export declare const wrapper: Wrapper<UsersService>;",
	"export declare const either: Either;",
	"export declare const port: PortAlias;",
	"export declare const count: Count;",
	"export declare const service: UsersService;"
);

function aliased(name: string): string | null {
	return aliasedClass(ts, source.checker, annotatedName(source, name));
}

describe(aliasedClass, { timeout: 60_000 }, () => {
	describe("when the alias stands for a class", () => {
		it.each([
			["a class of the file", "users", "UsersService"],
			["an alias of a class", "allUsers", "UsersService"],
			["a class with type arguments", "repository", "Repository"],
			["an imported class", "logger", "Logger"]
		])("gives the name of %s", (_, name, expected) => {
			expect.assertions(1);

			expect(aliased(name)).toBe(expected);
		});
	});

	describe("when the alias stands for something else", () => {
		it.each([
			["its own type parameter", "wrapper"],
			["a union of classes", "either"],
			["an interface", "port"],
			["a primitive", "count"]
		])("gives null for %s", (_, name) => {
			expect.assertions(1);

			expect(aliased(name)).toBeNull();
		});
	});

	describe("when the name is not a type alias", () => {
		it("gives null", () => {
			expect.assertions(1);

			expect(aliased("service")).toBeNull();
		});
	});
});
