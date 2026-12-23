import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typedCode } from "../../../testing/typed-code";
import { annotatedName } from "../testing/annotated-name";
import type { DeclaredAs } from "./declared-as";
import { declaredAs } from "./declared-as";

const source = typedCode(
	'import { ConfigurableModuleBuilder, Logger, type LoggerService } from "@nestjs/common";',
	'import * as common from "@nestjs/common";',
	"// @ts-expect-error The module cannot be resolved.",
	'import { Missing } from "./missing";',
	"class Local {}",
	"abstract class Abstract {}",
	"class Generic<Item> {",
	"	items: Item[] = [];",
	"}",
	"class Merged {}",
	"interface Merged {",
	"	extra: string;",
	"}",
	"interface Port {}",
	"type Alias = Local;",
	"type Wrapper<Wrapped> = Wrapped;",
	"interface Shared {}",
	"declare const Shared: new () => Shared;",
	"enum Role {",
	"	Admin",
	"}",
	"export declare const local: Local;",
	"export declare const abstract: Abstract;",
	"export declare const generic: Generic<string>;",
	"export declare const merged: Merged;",
	"export declare const importedClass: Logger;",
	"export declare const importedGenericClass: ConfigurableModuleBuilder<Port>;",
	"export declare const namespaceClass: common.Logger;",
	"export declare const port: Port;",
	"export declare const importedInterface: LoggerService;",
	"export declare const namespaceInterface: common.LoggerService;",
	"export declare const alias: Alias;",
	"export declare const wrapper: Wrapper<Local>;",
	"export declare const shared: Shared;",
	"export declare const role: Role;",
	"export declare const global: Promise<Local>;",
	"export declare const missing: Missing;",
	"// @ts-expect-error The name is not declared.",
	"export declare const undeclared: Nothing;"
);

function declared(name: string): DeclaredAs {
	return declaredAs(ts, source.checker, annotatedName(source, name));
}

describe(declaredAs, { timeout: 60_000 }, () => {
	describe("when the name is declared as a class", () => {
		it.each([
			["a class of the file", "local"],
			["an abstract class", "abstract"],
			["a generic class", "generic"],
			["a class merged with an interface", "merged"],
			["an imported class", "importedClass"],
			["an imported generic class", "importedGenericClass"],
			["a class of a namespace import", "namespaceClass"]
		])("gives class for %s", (_, name) => {
			expect.assertions(1);

			expect(declared(name)).toBe("class");
		});
	});

	describe("when the name is declared as an interface only", () => {
		it.each([
			["an interface of the file", "port"],
			["an imported interface", "importedInterface"],
			["an interface of a namespace import", "namespaceInterface"]
		])("gives interface for %s", (_, name) => {
			expect.assertions(1);

			expect(declared(name)).toBe("interface");
		});
	});

	describe("when the name is declared as a type alias only", () => {
		it.each([
			["an alias of a class", "alias"],
			["a generic alias", "wrapper"]
		])("gives alias for %s", (_, name) => {
			expect.assertions(1);

			expect(declared(name)).toBe("alias");
		});
	});

	describe("when a value also declares the name", () => {
		it.each([
			["an interface beside a constant of the same name", "shared"],
			["an enum", "role"],
			["a global interface beside a global value", "global"]
		])("gives other for %s", (_, name) => {
			expect.assertions(1);

			expect(declared(name)).toBe("other");
		});
	});

	describe("when the program has no declaration for the name", () => {
		it.each([
			["a name of a module that cannot be resolved", "missing"],
			["a name that is not declared", "undeclared"]
		])("gives unresolved for %s", (_, name) => {
			expect.assertions(1);

			expect(declared(name)).toBe("unresolved");
		});
	});
});
