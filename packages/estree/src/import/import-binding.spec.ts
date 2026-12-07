import { lines, lintAndFix, singleRuleConfig } from "@gabroberge/oxlint-testing";
import type { Rule } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { variableInScope } from "../scope/variable-in-scope";
import type { ImportBinding } from "./import-binding";
import { importBinding } from "./import-binding";

interface BindingSummary {
	source: string;
	specifier: string;
}

function bindingOf(code: string, name: string): BindingSummary | null {
	const found: (ImportBinding | null)[] = [];
	const probe: Rule = {
		create(context) {
			return {
				ExpressionStatement(node) {
					const variable = variableInScope(context.sourceCode.getScope(node), name);
					if (variable === null) {
						throw new Error(`${name} is not declared`);
					}

					found.push(importBinding(variable));
				}
			};
		}
	};

	lintAndFix(lines(code, `${name};`), [singleRuleConfig("probe", "import-binding", probe, "error")], "index.ts");

	const binding = found.at(0);
	if (binding === undefined) {
		throw new Error("the probe did not run");
	}

	if (binding === null) {
		return null;
	}

	return { source: binding.declaration.source.value, specifier: binding.specifier.type };
}

describe(importBinding, () => {
	it.each([
		["a named import", 'import { Injectable } from "@nestjs/common";', "ImportSpecifier"],
		["an aliased import", 'import { Controller as Injectable } from "@nestjs/common";', "ImportSpecifier"],
		["a namespace import", 'import * as Injectable from "@nestjs/common";', "ImportNamespaceSpecifier"],
		["a default import", 'import Injectable from "@nestjs/common";', "ImportDefaultSpecifier"]
	])("returns the declaration and specifier of %s", (_, code, specifier) => {
		expect.assertions(1);

		expect(bindingOf(code, "Injectable")).toStrictEqual({ source: "@nestjs/common", specifier });
	});

	it.each([
		["a local constant", "const Injectable = () => undefined;"],
		["a function", "function Injectable(): void {}"],
		["an import-equals declaration", 'import Injectable = require("@nestjs/common");']
	])("returns null for %s", (_, code) => {
		expect.assertions(1);

		expect(bindingOf(code, "Injectable")).toBeNull();
	});
});
