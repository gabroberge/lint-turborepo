import {
	identifier,
	importDeclaration,
	importNamespaceSpecifier,
	importSpecifier,
	stringLiteral
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { Binding } from "./binding-from-exported-name";
import { collectImport } from "./collect-import";

const nestCommon = stringLiteral("@nestjs/common");

describe(collectImport, () => {
	it("binds Nest HTTP and Controller specifiers, including aliases", () => {
		expect.assertions(1);

		const bindings = new Map<string, Binding>();
		const specifiers = [
			importSpecifier("Controller", { local: identifier("HttpController") }),
			importSpecifier("Get", { local: identifier("Read") })
		];

		collectImport(importDeclaration(specifiers, { source: nestCommon }), bindings);

		expect(Object.fromEntries(bindings)).toStrictEqual({
			HttpController: { type: "controller" },
			Read: { method: "GET", type: "method" }
		});
	});

	it("binds a namespace import", () => {
		expect.assertions(1);

		const bindings = new Map<string, Binding>();
		const specifiers = [importNamespaceSpecifier({ local: identifier("nest") })];

		collectImport(importDeclaration(specifiers, { source: nestCommon }), bindings);

		expect(Object.fromEntries(bindings)).toStrictEqual({
			nest: { type: "namespace" }
		});
	});

	it("ignores a different module", () => {
		expect.assertions(1);

		const bindings = new Map<string, Binding>();
		const source = stringLiteral("@nestjs/core");

		collectImport(importDeclaration([importSpecifier("Get")], { source }), bindings);

		expect(bindings.size).toBe(0);
	});

	it("ignores a type-only import", () => {
		expect.assertions(1);

		const bindings = new Map<string, Binding>();

		collectImport(
			importDeclaration([importSpecifier("Get")], { importKind: "type", source: nestCommon }),
			bindings
		);

		expect(bindings.size).toBe(0);
	});
});
