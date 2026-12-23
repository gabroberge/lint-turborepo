import { visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { parameterSite } from "./parameter-site";
import type { SiteSummary } from "./testing/site-summary";
import { siteSummary } from "./testing/site-summary";

function expected(type: string | null, ...decorators: string[]): SiteSummary {
	return { decorators, target: "parameter", type };
}

/** The source text of the node of the site of each constructor parameter written as `parameters`. */
function nodes(parameters: string): string[] {
	const code = `class UsersFacade {\n\tconstructor(${parameters}) {}\n}\n`;

	return visitCode<string>(code, "users.facade.ts", (context, collect) => ({
		MethodDefinition(node) {
			for (const parameter of node.value.params) {
				collect(context.sourceCode.getText(parameterSite(parameter).node));
			}
		}
	}));
}

/** The site of each constructor parameter written as `parameters`. */
function sites(parameters: string): SiteSummary[] {
	const code = `class UsersFacade {\n\tconstructor(${parameters}) {}\n}\n`;

	return visitCode<SiteSummary>(code, "users.facade.ts", (context, collect) => ({
		MethodDefinition(node) {
			for (const parameter of node.value.params) {
				collect(siteSummary(context.sourceCode, parameterSite(parameter)));
			}
		}
	}));
}

describe(parameterSite, () => {
	describe("when the parameter is a plain binding", () => {
		it("reads its type", () => {
			expect.assertions(1);

			expect(sites("users: UsersService")).toStrictEqual([expected("UsersService")]);
		});

		it("reads its decorators", () => {
			expect.assertions(1);

			expect(sites("@Optional() @Inject() users: UsersService")).toStrictEqual([
				expected("UsersService", "@Optional()", "@Inject()")
			]);
		});

		it("has no type without an annotation", () => {
			expect.assertions(1);

			expect(sites("users")).toStrictEqual([expected(null)]);
		});
	});

	describe("when the parameter is a parameter property", () => {
		it("reads the type of the binding", () => {
			expect.assertions(1);

			expect(sites("private readonly users: UsersService")).toStrictEqual([expected("UsersService")]);
		});

		it("reads the decorators before the modifiers", () => {
			expect.assertions(1);

			expect(sites("@Inject() private readonly users: UsersService")).toStrictEqual([
				expected("UsersService", "@Inject()")
			]);
		});
	});

	describe("when the parameter has a default value", () => {
		it.each([
			["a plain binding", "@Optional() users: UsersService = fallback"],
			["a parameter property", "@Optional() private readonly users: UsersService = fallback"]
		])("reads the type and the decorators of %s", (_, parameters) => {
			expect.assertions(1);

			expect(sites(parameters)).toStrictEqual([expected("UsersService", "@Optional()")]);
		});
	});

	describe("when the parameter is a rest element", () => {
		it("reads the type of the element", () => {
			expect.assertions(1);

			expect(sites("...users: UsersService[]")).toStrictEqual([expected("UsersService[]")]);
		});
	});

	describe("the node of the site", () => {
		it.each([
			["a plain binding", "users: UsersService"],
			["a parameter property with a default value", "private readonly users: UsersService = fallback"],
			["a rest element", "...users: UsersService[]"]
		])("is the whole parameter for %s", (_, parameter) => {
			expect.assertions(1);

			expect(nodes(parameter)).toStrictEqual([parameter]);
		});
	});
});
