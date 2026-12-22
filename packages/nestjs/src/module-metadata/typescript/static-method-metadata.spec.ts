import ts from "typescript";
import { describe, expect, it } from "vitest";

import { readerOf } from "../../testing/reader-of";
import { typedCode } from "../../testing/typed-code";
import { staticMethodMetadata } from "./static-method-metadata";
import { staticMethods } from "./static-methods";

const source = typedCode(
	'import type { DynamicModule } from "@nestjs/common";',
	"declare function build(): DynamicModule;",
	"declare const cached: boolean;",
	"export class DatabaseModule {",
	"	static forRoot(): DynamicModule {",
	'		return { module: DatabaseModule, providers: [{ provide: "options", useValue: 1 }] };',
	"	}",
	"	static forFeature(): DynamicModule {",
	"		if (cached) {",
	"			return build();",
	"		}",
	'		return { module: DatabaseModule, exports: ["options"] };',
	"	}",
	"	static register(): DynamicModule {",
	"		return build();",
	"	}",
	"	static describe(): string {",
	'		return "database";',
	"	}",
	"}"
);
const reader = readerOf(source);

/** How many metadata objects the static method `name` returns, and whether it is resolved. */
function metadata(name: string): [number, boolean] {
	const declaration = source.declarationOf("DatabaseModule");
	if (!ts.isClassDeclaration(declaration)) {
		throw new Error("expected a class");
	}

	const method = staticMethods(ts, declaration).find((candidate) => candidate.name?.getText() === name);
	if (method === undefined) {
		throw new Error(`DatabaseModule has no static method ${name}`);
	}

	const read = staticMethodMetadata(reader, declaration, method);

	return [read.metadata.length, read.resolved];
}

describe(staticMethodMetadata, () => {
	describe("when every return is a metadata object of the class", () => {
		it("gives the metadata of the object and is resolved", () => {
			expect.assertions(1);

			expect(metadata("forRoot")).toStrictEqual([1, true]);
		});
	});

	describe("when a return cannot be read", () => {
		it("keeps the objects that can and is unresolved", () => {
			expect.assertions(1);

			expect(metadata("forFeature")).toStrictEqual([1, false]);
		});

		it("is unresolved for a method that only declares a dynamic module", () => {
			expect.assertions(1);

			expect(metadata("register")).toStrictEqual([0, false]);
		});
	});

	describe("when the method returns no module metadata", () => {
		it("adds nothing and is resolved", () => {
			expect.assertions(1);

			expect(metadata("describe")).toStrictEqual([0, true]);
		});
	});
});
