import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { isCreation } from "../creation/is-creation";
import { resourceFate } from "./resource-fate";

interface FateSummary {
	closes: string[];
	name: string | null;
	released: boolean;
}

const IMPORT = 'import { Test } from "@nestjs/testing";';

const COMPILE = "Test.createTestingModule({}).compile()";

const CLOSING_NAMES = new Set(["close"]);

const NO_ALIAS = new Set<string>();

/** The fate of each testing module `code` compiles, in source order, with the text of the calls that close it. */
function fates(...code: string[]): FateSummary[] {
	return visitCode<FateSummary>(lines(IMPORT, ...code), "users.service.spec.ts", (context, collect) => ({
		CallExpression(node) {
			const { sourceCode } = context;
			if (!isCreation(sourceCode, node, NO_ALIAS)) {
				return;
			}

			const fate = resourceFate(sourceCode, node, CLOSING_NAMES);

			collect({ ...fate, closes: fate.closes.map((close) => sourceCode.getText(close)) });
		}
	}));
}

describe(resourceFate, () => {
	describe("when the module is held in a variable", () => {
		it("finds a close written in another function", () => {
			expect.assertions(1);

			const code = [
				"let moduleRef;",
				"beforeEach(async () => {",
				`\tmoduleRef = await ${COMPILE};`,
				"});",
				"afterEach(async () => {",
				"\tawait moduleRef.close();",
				"});"
			];

			expect(fates(...code)).toStrictEqual([
				{ closes: ["moduleRef.close()"], name: "moduleRef", released: false }
			]);
		});

		it("names the variable of a module that is only read", () => {
			expect.assertions(1);

			const code = [`const moduleRef = await ${COMPILE};`, "const users = moduleRef.get(UsersService);"];

			expect(fates(...code)).toStrictEqual([{ closes: [], name: "moduleRef", released: false }]);
		});

		it("follows a second variable that holds the module", () => {
			expect.assertions(1);

			const code = [`const moduleRef = await ${COMPILE};`, "const held = moduleRef;", "await held.close();"];

			expect(fates(...code)).toStrictEqual([{ closes: ["held.close()"], name: "held", released: false }]);
		});

		it("ends on two variables assigned to each other", () => {
			expect.assertions(1);

			const code = [
				"let first;",
				"let second;",
				`first = await ${COMPILE};`,
				"second = first;",
				"first = second;"
			];

			expect(fates(...code)).toStrictEqual([{ closes: [], name: "second", released: false }]);
		});

		it("ignores a close on another variable of the same name", () => {
			expect.assertions(1);

			const code = [
				`const moduleRef = await ${COMPILE};`,
				"async function teardown(moduleRef) {",
				"\tawait moduleRef.close();",
				"}"
			];

			expect(fates(...code)).toStrictEqual([{ closes: [], name: "moduleRef", released: false }]);
		});
	});

	describe("when an application is created from the module", () => {
		it("finds the close of the application and names its variable", () => {
			expect.assertions(1);

			const code = [
				`const moduleRef = await ${COMPILE};`,
				"const app = moduleRef.createNestApplication();",
				"await app.init();",
				"await app.close();"
			];

			expect(fates(...code)).toStrictEqual([{ closes: ["app.close()"], name: "app", released: false }]);
		});

		it("follows an application created and initialized in one chain", () => {
			expect.assertions(1);

			const code = [
				"let app;",
				`app = await (await ${COMPILE}).createNestApplication().init();`,
				"await app.close();"
			];

			expect(fates(...code)).toStrictEqual([{ closes: ["app.close()"], name: "app", released: false }]);
		});

		it("lists the closes of the module and of the application", () => {
			expect.assertions(1);

			const code = [
				`const moduleRef = await ${COMPILE};`,
				"const app = moduleRef.createNestApplication();",
				"await app.close();",
				"await moduleRef.close();"
			];

			expect(fates(...code)).toStrictEqual([
				{ closes: ["app.close()", "moduleRef.close()"], name: "app", released: false }
			]);
		});
	});

	describe("when the module is not held in a variable", () => {
		it.each([
			["a module that is dropped", `await ${COMPILE};`],
			["a module that is only read", `const users = (await ${COMPILE}).get(UsersService);`]
		])("has no name for %s", (_, code) => {
			expect.assertions(1);

			expect(fates(code)).toStrictEqual([{ closes: [], name: null, released: false }]);
		});

		it("finds a close called on the compiled module", () => {
			expect.assertions(1);

			const code = `await (await ${COMPILE}).close();`;

			expect(fates(code)).toStrictEqual([
				{ closes: [`(await ${COMPILE}).close()`], name: null, released: false }
			]);
		});
	});

	describe("when the module leaves the reach of the analysis", () => {
		it.each([
			["a returned module", ["function create() {", `\treturn ${COMPILE};`, "}"], null],
			[
				"a returned variable",
				["async function create() {", `\tconst moduleRef = await ${COMPILE};`, "\treturn moduleRef;", "}"],
				"moduleRef"
			],
			[
				"a returned application",
				[
					"async function create() {",
					`\tconst moduleRef = await ${COMPILE};`,
					"\treturn moduleRef.createNestApplication();",
					"}"
				],
				"moduleRef"
			],
			[
				"a variable passed to a function",
				[`const moduleRef = await ${COMPILE};`, "configure(moduleRef);"],
				"moduleRef"
			]
		])("is released for %s", (_, code, name) => {
			expect.assertions(1);

			expect(fates(...code)).toStrictEqual([{ closes: [], name, released: true }]);
		});
	});
});
