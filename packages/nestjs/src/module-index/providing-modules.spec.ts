import ts from "typescript";
import { describe, expect, it } from "vitest";

import type { TokenIdentity } from "../module-metadata";
import { declarationToken } from "../module-metadata";
import { readerOf } from "../testing/reader-of";
import { tokenName } from "../testing/token-name";
import { typedCode } from "../testing/typed-code";
import { buildModuleIndex } from "./build-module-index";
import { providingModules } from "./providing-modules";

const SOURCE = typedCode(
	'import { forwardRef, Logger, Module } from "@nestjs/common";',
	"class Clock {}",
	"class Mailer {}",
	"class Forwarded {}",
	"class Exported {}",
	"class Controlled {}",
	"class Returned {}",
	"class Unlisted {}",
	"@Module({",
	"	controllers: [Controlled],",
	"	exports: [Exported],",
	"	providers: [Clock, Logger, forwardRef(() => Forwarded)]",
	"})",
	"export class UsersModule {}",
	"@Module({",
	"	providers: [Clock, Clock, Logger, { provide: Mailer, useClass: Mailer }, { provide: Exported, useValue: 1 }]",
	"})",
	"export class OrdersModule {",
	"	static forRoot(): unknown {",
	"		return { module: OrdersModule, providers: [Clock, Returned] };",
	"	}",
	"}",
	"@Module({ providers: [Mailer] })",
	"export class MailModule {}"
);

const LOGGER: TokenIdentity = { kind: "import", name: "Logger", source: "@nestjs/common" };

/** The identity of the class `name` that the source declares. */
function classToken(name: string): TokenIdentity {
	const declaration = SOURCE.declarationOf(name);
	if (!ts.isClassDeclaration(declaration) || declaration.name === undefined) {
		throw new Error(`${name} is not a named class`);
	}

	return declarationToken(declaration.name);
}

/** The names of the modules of the source that provide `token`, in the order of the index. */
function providing(token: TokenIdentity): string[] {
	const index = buildModuleIndex(readerOf(SOURCE));

	return providingModules(index, token).map((module) => tokenName(module.token));
}

describe(providingModules, { timeout: 60_000 }, () => {
	describe("a class that modules name in providers", () => {
		it("gives each module once, whatever the number of its entries", () => {
			expect.assertions(1);

			expect(providing(classToken("Clock"))).toStrictEqual(["UsersModule", "OrdersModule"]);
		});

		it("gives a module that names it in the object a static method returns", () => {
			expect.assertions(1);

			expect(providing(classToken("Returned"))).toStrictEqual(["OrdersModule"]);
		});

		it("gives the modules that name a class of a package", () => {
			expect.assertions(1);

			expect(providing(LOGGER)).toStrictEqual(["UsersModule", "OrdersModule"]);
		});
	});

	describe("a class that a module registers another way", () => {
		it("leaves out the module whose provider object provides or instantiates it", () => {
			expect.assertions(1);

			expect(providing(classToken("Mailer"))).toStrictEqual(["MailModule"]);
		});

		it.each([
			["behind forwardRef", "Forwarded"],
			["in exports, and as the token of a provider object", "Exported"],
			["in controllers", "Controlled"],
			["nowhere", "Unlisted"]
		])("gives no module for a class named %s", (_, name) => {
			expect.assertions(1);

			expect(providing(classToken(name))).toStrictEqual([]);
		});
	});

	describe("a token that has no identity", () => {
		it("gives no module", () => {
			expect.assertions(1);

			expect(providing({ kind: "unknown" })).toStrictEqual([]);
		});
	});
});
