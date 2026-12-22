import type { TypedSource } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { declarationToken } from "../module-metadata";
import { readerOf } from "../testing/reader-of";
import { typedCode } from "../testing/typed-code";
import { buildModuleIndex } from "./build-module-index";
import type { ClassRegistration } from "./class-registration";
import { classRegistration } from "./class-registration";

const CLASSES = [
	'import { forwardRef, Module } from "@nestjs/common";',
	"class Listed {}",
	"class Forwarded {}",
	"class Controlled {}",
	"class Token {}",
	"class Implementation {}",
	"class Existing {}",
	"class Returned {}",
	"class Exported {}",
	"class Consumed {}",
	"class Unnamed {}",
	"declare function build(): never[];"
];

const MODULE = [
	"@Module({",
	"	controllers: [Controlled],",
	"	exports: [Exported],",
	"	providers: [",
	"		Listed,",
	"		forwardRef(() => Forwarded),",
	"		{ provide: Token, useFactory: (consumed: Consumed) => consumed, inject: [Consumed] },",
	'		{ provide: "implementation", useClass: Implementation },',
	'		{ provide: "existing", useExisting: Existing }',
	"	]",
	"})",
	"export class AppModule {",
	"	static forRoot(): unknown {",
	"		return { module: AppModule, providers: [Returned] };",
	"	}",
	"}"
];

const READABLE = typedCode(...CLASSES, ...MODULE);
const UNREADABLE = typedCode(...CLASSES, ...MODULE, "@Module({ providers: build() })", "export class BuiltModule {}");

/** How the modules of `source` register the class `name` it declares. */
function registration(source: TypedSource, name: string): ClassRegistration | null {
	const declaration = source.declarationOf(name);
	if (!ts.isClassDeclaration(declaration) || declaration.name === undefined) {
		throw new Error(`${name} is not a named class`);
	}

	const index = buildModuleIndex(readerOf(source));
	const indexed = index.classOf(declarationToken(declaration.name));
	if (indexed === null) {
		return null;
	}

	return classRegistration(index, indexed);
}

describe(classRegistration, { timeout: 60_000 }, () => {
	describe("a class that a module registers", () => {
		it.each([
			["listed in providers", "Listed"],
			["listed in providers behind forwardRef", "Forwarded"],
			["listed in controllers", "Controlled"],
			["that is the provide token of a factory", "Token"],
			["named with useClass", "Implementation"],
			["named with useExisting", "Existing"],
			["listed in the object a static method returns", "Returned"]
		])("is registered when %s", (_, name) => {
			expect.assertions(1);

			expect(registration(READABLE, name)).toBe("registered");
		});

		it("stays registered beside a module that cannot be read", () => {
			expect.assertions(1);

			expect(registration(UNREADABLE, "Listed")).toBe("registered");
		});
	});

	describe("a class that no module registers", () => {
		it.each([
			["nothing names", "Unnamed"],
			["exports alone name", "Exported"],
			["the inject of a factory alone names", "Consumed"]
		])("is unregistered when %s and every module is read", (_, name) => {
			expect.assertions(1);

			expect(registration(READABLE, name)).toBe("unregistered");
		});

		it("is unknown beside a module that cannot be read", () => {
			expect.assertions(1);

			expect(registration(UNREADABLE, "Unnamed")).toBe("unknown");
		});
	});
});
