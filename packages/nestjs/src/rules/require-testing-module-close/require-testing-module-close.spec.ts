import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { lintWithOxlint } from "../../testing/lint-with-oxlint";
import { requireTestingModuleCloseRule } from "./require-testing-module-close";
import { lint } from "./testing/lint";

const RULE_ID = "nestjs/require-testing-module-close";

const neverClosed = { messageId: "neverClosed", ruleId: RULE_ID };
const neverClosedAfterUse = { messageId: "neverClosedAfterUse", ruleId: RULE_ID };
const neverKept = { messageId: "neverKept", ruleId: RULE_ID };
const closedOnce = { messageId: "closedOnce", ruleId: RULE_ID };

const NEVER_CLOSED = "This testing module is never closed, so its providers keep their connections and timers.";

const IMPORTS = [
	'import type { INestApplication } from "@nestjs/common";',
	'import { Test, type TestingModule } from "@nestjs/testing";'
];

const COMPILE = "Test.createTestingModule({ providers: [UsersService] }).compile()";

const MODULE = "let moduleRef: TestingModule;";

const APP = "let app: INestApplication;";

const CREATE_MODULE = `moduleRef = await ${COMPILE};`;

const CREATE_APP = [
	`const moduleRef = await ${COMPILE};`,
	"",
	"app = moduleRef.createNestApplication();",
	"await app.init();"
];

/** The lines of a call of `hook` whose async callback runs `statements`. */
function hook(name: string, ...statements: string[]): string[] {
	return [`${name}(async () => {`, ...statements.map((statement) => `\t${statement}`), "});", ""];
}

/** A spec file whose suite `UsersService` has `body`, after `declarations`. */
function specFile(body: string[], declarations: string[] = IMPORTS): string {
	return lines(
		...declarations,
		"",
		'describe("UsersService", () => {',
		...body.map((line) => `\t${line}`),
		'\tit("finds a user", () => {});',
		"});"
	);
}

const HELPER_FUNCTION = [APP, "", ...hook("beforeAll", "app = await createApp();")];

const HELPER_METHOD = [APP, "", ...hook("beforeAll", "app = await TestApp.createApp({ database });")];

const SHUTDOWN_METHOD = [
	MODULE,
	"",
	...hook("beforeEach", CREATE_MODULE),
	...hook("afterEach", "await moduleRef.shutdown();")
];

const SHUTDOWN_FUNCTION_AFTER_ALL = [
	MODULE,
	"",
	...hook("beforeEach", CREATE_MODULE),
	...hook("afterAll", "await shutdown(moduleRef);")
];

describe("require-testing-module-close", () => {
	describe("meta", () => {
		it("warns by default", () => {
			expect.assertions(1);

			expect(requireTestingModuleCloseRule.defaultSeverity).toBe("warn");
		});

		it("is not recommended", () => {
			expect.assertions(1);

			expect(requireTestingModuleCloseRule.meta?.docs?.recommended).toBe(false);
		});

		it("offers neither a fix nor a suggestion", () => {
			expect.assertions(2);

			expect(requireTestingModuleCloseRule.meta?.fixable).toBeUndefined();
			expect(requireTestingModuleCloseRule.meta?.hasSuggestions).toBeUndefined();
		});
	});

	describe("when the module is never closed", () => {
		it("reports the creation and names the variable and the hook to close it in", () => {
			expect.assertions(2);

			const code = specFile([MODULE, "", ...hook("beforeEach", CREATE_MODULE)]);
			const result = lint(code);

			expect(result.messages).toMatchObject([
				{
					...neverClosed,
					column: 21,
					line: 8,
					message: `${NEVER_CLOSED} Call \`moduleRef.close()\` in \`afterEach\`.`
				}
			]);
			expect(result.output).toBe(code);
		});

		it("names afterAll for a module created in beforeAll", () => {
			expect.assertions(1);

			const code = specFile([MODULE, "", ...hook("beforeAll", CREATE_MODULE)]);

			expect(lint(code).messages).toMatchObject([
				{ ...neverClosed, message: `${NEVER_CLOSED} Call \`moduleRef.close()\` in \`afterAll\`.` }
			]);
		});

		it("names the application created from the module", () => {
			expect.assertions(1);

			const code = specFile([APP, "", ...hook("beforeAll", ...CREATE_APP)]);

			expect(lint(code).messages).toMatchObject([
				{ ...neverClosed, message: `${NEVER_CLOSED} Call \`app.close()\` in \`afterAll\`.` }
			]);
		});

		it("names no hook for a module created in a test", () => {
			expect.assertions(1);

			const code = specFile(['it("starts", async () => {', `\tconst moduleRef = await ${COMPILE};`, "});"]);

			expect(lint(code).messages).toMatchObject([
				{
					...neverClosedAfterUse,
					message: `${NEVER_CLOSED} Call \`moduleRef.close()\` once it is no longer used.`
				}
			]);
		});

		it.each([
			["dropped", `await ${COMPILE};`],
			["only read where it is compiled", `users = (await ${COMPILE}).get(UsersService);`]
		])("asks to keep a module that is %s", (_, statement) => {
			expect.assertions(1);

			expect(lint(specFile(hook("beforeEach", statement))).messages).toMatchObject([
				{ ...neverKept, message: `${NEVER_CLOSED} Keep it in a variable and call \`close()\` on it.` }
			]);
		});

		it.each([
			[
				"a builder with overrides",
				["moduleRef = await Test.createTestingModule({}).overrideProvider(Clock).useValue(clock).compile();"]
			],
			[
				"a builder held in a constant",
				["const builder = Test.createTestingModule({});", "moduleRef = await builder.compile();"]
			],
			["a module that is only read", [CREATE_MODULE, "users = moduleRef.get(UsersService);"]],
			["a module initialized on its own", [CREATE_MODULE, "await moduleRef.init();"]]
		])("reports %s", (_, statements) => {
			expect.assertions(1);

			expect(lint(specFile([MODULE, "", ...hook("beforeEach", ...statements)])).messages).toMatchObject([
				neverClosed
			]);
		});

		it("reports each module of the file", () => {
			expect.assertions(1);

			const code = specFile([
				MODULE,
				"",
				...hook("beforeEach", CREATE_MODULE),
				...hook("beforeAll", `const other = await ${COMPILE};`)
			]);

			expect(lint(code).messages).toMatchObject([
				{ ...neverClosed, line: 8 },
				{ ...neverClosed, line: 12 }
			]);
		});

		it("reports a module when the close is on a parameter of the same name", () => {
			expect.assertions(1);

			const code = specFile([
				MODULE,
				"",
				...hook("beforeEach", CREATE_MODULE),
				"async function teardown(moduleRef: TestingModule) {",
				"\tawait moduleRef.close();",
				"}"
			]);

			expect(lint(code).messages).toMatchObject([neverClosed]);
		});
	});

	describe("when the module or its application is closed", () => {
		it.each([
			[
				"an application closed in afterAll",
				[APP, "", ...hook("beforeAll", ...CREATE_APP), ...hook("afterAll", "await app.close();")]
			],
			[
				"a module closed in afterEach",
				[MODULE, "", ...hook("beforeEach", CREATE_MODULE), ...hook("afterEach", "await moduleRef.close();")]
			],
			[
				"a module closed through an optional chain",
				[MODULE, "", ...hook("beforeEach", CREATE_MODULE), "afterEach(() => moduleRef?.close());"]
			],
			[
				"a module closed in a function of the file",
				[
					MODULE,
					"",
					...hook("beforeEach", CREATE_MODULE),
					"async function teardown() {",
					"\tawait moduleRef.close();",
					"}",
					"afterEach(teardown);"
				]
			],
			[
				"a module closed where it is created",
				hook("beforeEach", `const moduleRef = await ${COMPILE};`, "await moduleRef.close();")
			],
			[
				"an application created and initialized in one chain",
				[
					APP,
					"",
					...hook("beforeAll", `app = await (await ${COMPILE}).createNestApplication().init();`),
					...hook("afterAll", "await app.close();")
				]
			],
			[
				"a microservice closed in afterAll",
				[
					"let service;",
					"",
					...hook("beforeAll", `service = (await ${COMPILE}).createNestMicroservice({});`),
					...hook("afterAll", "await service.close();")
				]
			],
			[
				"a module created before each test and closed in both teardown hooks",
				[
					MODULE,
					"",
					...hook("beforeEach", CREATE_MODULE),
					...hook("afterEach", "await moduleRef.close();"),
					...hook("afterAll", "await moduleRef.close();")
				]
			]
		])("accepts %s", (_, body) => {
			expect.assertions(1);

			expect(lint(specFile(body)).messages).toStrictEqual([]);
		});
	});

	describe("when the module is created before each test and closed after all of them", () => {
		it("reports the creation and names the mismatch", () => {
			expect.assertions(1);

			const code = specFile([
				MODULE,
				"",
				...hook("beforeEach", CREATE_MODULE),
				...hook("afterAll", "await moduleRef.close();")
			]);

			expect(lint(code).messages).toMatchObject([
				{
					...closedOnce,
					line: 8,
					message:
						"This testing module is created before each test and closed only in `afterAll`, so every instance but the last stays open. Call `moduleRef.close()` in `afterEach`."
				}
			]);
		});

		it("reports the module whose application is closed in afterAll", () => {
			expect.assertions(1);

			const code = specFile([
				APP,
				"",
				...hook("beforeEach", ...CREATE_APP),
				...hook("afterAll", "await app.close();")
			]);

			expect(lint(code).messages).toMatchObject([
				{ ...closedOnce, message: expect.stringContaining("Call `app.close()` in `afterEach`.") as string }
			]);
		});
	});

	describe("when the module leaves the reach of the file", () => {
		it.each([
			[
				"a module returned by the function that creates it",
				["function createModule() {", `\treturn ${COMPILE};`, "}"]
			],
			["a module returned by an arrow function", [`const createModule = () => ${COMPILE};`]],
			[
				"an application returned by the function that creates it",
				[
					"async function createApp() {",
					`\tconst moduleRef = await ${COMPILE};`,
					"",
					"\treturn moduleRef.createNestApplication();",
					"}"
				]
			],
			[
				"a module passed to a function",
				[MODULE, "", ...hook("beforeEach", CREATE_MODULE, "register(moduleRef);")]
			],
			["a module compiled as an argument", hook("beforeEach", `register(await ${COMPILE});`)],
			["a module stored in a property", hook("beforeEach", `context.moduleRef = await ${COMPILE};`)],
			["a module handled as a promise", hook("beforeEach", `await ${COMPILE}.then(register);`)]
		])("accepts %s", (_, body) => {
			expect.assertions(1);

			expect(lint(specFile(body)).messages).toStrictEqual([]);
		});
	});

	describe("when Test is not the one of @nestjs/testing", () => {
		it("accepts a module that is never closed", () => {
			expect.assertions(1);

			const code = specFile(
				[MODULE, "", ...hook("beforeEach", CREATE_MODULE)],
				['import { Test } from "./testing";']
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when a helper creates the application", () => {
		it.each([
			["a function", HELPER_FUNCTION],
			["a method", HELPER_METHOD]
		])("reports %s listed in createAliases", (_, body) => {
			expect.assertions(1);

			expect(lint(specFile(body), { createAliases: ["createApp"] }).messages).toMatchObject([
				{ ...neverClosed, message: `${NEVER_CLOSED} Call \`app.close()\` in \`afterAll\`.` }
			]);
		});

		it("accepts a listed helper whose application is closed", () => {
			expect.assertions(1);

			const code = specFile([...HELPER_FUNCTION, ...hook("afterAll", "await app.close();")]);

			expect(lint(code, { createAliases: ["createApp"] }).messages).toStrictEqual([]);
		});

		it("accepts a helper that is not listed", () => {
			expect.assertions(1);

			expect(lint(specFile(HELPER_FUNCTION)).messages).toStrictEqual([]);
		});
	});

	describe("when a helper closes the module", () => {
		it("accepts a method listed in closeAliases", () => {
			expect.assertions(1);

			expect(lint(specFile(SHUTDOWN_METHOD), { closeAliases: ["shutdown"] }).messages).toStrictEqual([]);
		});

		it("reports a module closed by a method that is not listed", () => {
			expect.assertions(1);

			expect(lint(specFile(SHUTDOWN_METHOD)).messages).toMatchObject([neverClosed]);
		});

		it("reads a function listed in closeAliases as a close, and reports its mismatch", () => {
			expect.assertions(1);

			expect(lint(specFile(SHUTDOWN_FUNCTION_AFTER_ALL), { closeAliases: ["shutdown"] }).messages).toMatchObject([
				closedOnce
			]);
		});

		it("accepts a module passed to a function that is not listed", () => {
			expect.assertions(1);

			expect(lint(specFile(SHUTDOWN_FUNCTION_AFTER_ALL)).messages).toStrictEqual([]);
		});
	});

	describe("with Oxlint", () => {
		it.each([
			["a module that is never closed", [MODULE, "", ...hook("beforeEach", CREATE_MODULE)]],
			[
				"a module created before each test and closed after all of them",
				[MODULE, "", ...hook("beforeEach", CREATE_MODULE), ...hook("afterAll", "await moduleRef.close();")]
			]
		])("reports %s, without fixing it", (_, body) => {
			expect.assertions(2);

			const code = specFile(body);
			const result = lintWithOxlint("require-testing-module-close", code);

			expect(result.status).not.toBe(0);
			expect(result.output).toBe(code);
		});

		it.each([
			[
				"an application closed in afterAll",
				[APP, "", ...hook("beforeAll", ...CREATE_APP), ...hook("afterAll", "await app.close();")]
			],
			["a module returned by an arrow function", [`const createModule = () => ${COMPILE};`]]
		])("accepts %s", (_, body) => {
			expect.assertions(1);

			const code = specFile(body);

			expect(lintWithOxlint("require-testing-module-close", code)).toStrictEqual({ output: code, status: 0 });
		});

		it("reports a helper listed in createAliases", () => {
			expect.assertions(1);

			const code = specFile([APP, "", ...hook("beforeAll", "app = await createApp();")]);
			const result = lintWithOxlint("require-testing-module-close", code, [{ createAliases: ["createApp"] }]);

			expect(result.status).not.toBe(0);
		});

		it("accepts a method listed in closeAliases", () => {
			expect.assertions(1);

			const code = specFile([
				MODULE,
				"",
				...hook("beforeEach", CREATE_MODULE),
				...hook("afterEach", "await moduleRef.shutdown();")
			]);
			const result = lintWithOxlint("require-testing-module-close", code, [{ closeAliases: ["shutdown"] }]);

			expect(result).toStrictEqual({ output: code, status: 0 });
		});
	});
});
