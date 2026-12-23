import { applySuggestion, lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { lintWithOxlint } from "../../testing/lint-with-oxlint";
import { requireShutdownHooksRule } from "./require-shutdown-hooks";
import { lint } from "./testing/lint";
import { oxlintProjectMessages } from "./testing/oxlint-project-messages";
import { projectLint } from "./testing/project-lint";

const FACTORY_IMPORT = 'import { NestFactory } from "@nestjs/core";';

const STARTS_WITHOUT_HOOKS =
	"This application starts without shutdown hooks, so a termination signal ends the process before `onModuleDestroy` and `onApplicationShutdown` run.";

const CONDITIONAL = "This application enables shutdown hooks only under a condition, so it can start without them.";

const MISSING_ON_EXPRESSION = `${STARTS_WITHOUT_HOOKS} Call \`enableShutdownHooks()\` on it before it starts listening.`;

const LISTEN = "await app.listen(3000);";

const CLOSING_HANDLER = ['process.on("SIGTERM", () => {', "	void app.close();", "});"];

/** A file that creates an application in `bootstrap()`, holds it in `app`, then runs `body`. */
function main(...body: string[]): string {
	return mainWith([], ...body);
}

/** The same file, with `declarations` between its import and `bootstrap()`. */
function mainWith(declarations: readonly string[], ...body: string[]): string {
	return lines(
		FACTORY_IMPORT,
		...declarations,
		"async function bootstrap() {",
		"	const app = await NestFactory.create(AppModule);",
		...body.map((line) => `	${line}`),
		"}"
	);
}

function missing(name: string): string {
	return `${STARTS_WITHOUT_HOOKS} Call \`${name}.enableShutdownHooks()\` before it starts listening.`;
}

function missingAfterSetup(functions: string): string {
	return `${STARTS_WITHOUT_HOOKS} Nothing enables them in ${functions} either. Call \`enableShutdownHooks()\` on the application before it starts listening.`;
}

/** The messages for `code`, which is no file of a project, in source order. */
function reported(code: string): string[] {
	return lint(code).messages.map((message) => message.message);
}

/** The messages for the entry file of the fixture project, importing its setup function from `setupModule`. */
function reportedWith(setupModule: string): string[] {
	return projectLint("main.ts", setupModule).messages.map((message) => message.message);
}

describe("require-shutdown-hooks", { timeout: 60_000 }, () => {
	describe("meta", () => {
		it("warns by default", () => {
			expect.assertions(1);

			expect(requireShutdownHooksRule.defaultSeverity).toBe("warn");
		});

		it("is not recommended", () => {
			expect.assertions(1);

			expect(requireShutdownHooksRule.meta?.docs?.recommended).toBe(false);
		});

		it("offers suggestions and no autofix", () => {
			expect.assertions(2);

			expect(requireShutdownHooksRule.meta?.hasSuggestions).toBe(true);
			expect(requireShutdownHooksRule.meta?.fixable).toBeUndefined();
		});
	});

	describe("when an application starts and nothing covers its shutdown", () => {
		it("reports the call that starts it, without fixing the file", () => {
			expect.assertions(2);

			const code = main(LISTEN);
			const result = lint(code);

			expect(result.messages).toMatchObject([
				{ line: 4, message: missing("app"), ruleId: "nestjs/require-shutdown-hooks" }
			]);
			expect(result.output).toBe(code);
		});

		it.each([
			[
				"a microservice",
				[
					FACTORY_IMPORT,
					"const app = await NestFactory.createMicroservice(AppModule, options);",
					"await app.listen();"
				]
			],
			[
				"an aliased NestFactory",
				[
					'import { NestFactory as Factory } from "@nestjs/core";',
					"const app = await Factory.create(AppModule);",
					LISTEN
				]
			],
			[
				"NestFactory read on a namespace import",
				[
					'import * as core from "@nestjs/core";',
					"const app = await core.NestFactory.create(AppModule);",
					LISTEN
				]
			],
			[
				"an application assigned after its declaration",
				[
					FACTORY_IMPORT,
					"async function bootstrap() {",
					"	let app;",
					"	app = await NestFactory.create(AppModule);",
					`	${LISTEN}`,
					"}"
				]
			]
		])("reports %s", (_, code) => {
			expect.assertions(1);

			expect(reported(lines(...code))).toStrictEqual([missing("app")]);
		});

		it("reports once, on the first call that starts a hybrid application", () => {
			expect.assertions(1);

			const { messages } = lint(
				main("app.connectMicroservice(options);", "await app.startAllMicroservices();", LISTEN)
			);

			expect(messages.map((message) => [message.line, message.message])).toStrictEqual([[5, missing("app")]]);
		});

		it("reports the application that is not covered, beside one that is", () => {
			expect.assertions(1);

			const code = main(
				"app.enableShutdownHooks();",
				LISTEN,
				"const worker = await NestFactory.createMicroservice(WorkerModule, options);",
				"await worker.listen();"
			);

			expect(reported(code)).toStrictEqual([missing("worker")]);
		});

		it("names no variable for an application started where it is created", () => {
			expect.assertions(1);

			const code = lines(FACTORY_IMPORT, "(await NestFactory.create(AppModule)).listen(3000);");

			expect(reported(code)).toStrictEqual([MISSING_ON_EXPRESSION]);
		});
	});

	describe("when the application is closed or passed around without a shutdown strategy", () => {
		it.each([
			["a close() that no signal leads to", [LISTEN, "await app.close();"]],
			[
				"a signal handler that does not close it",
				['process.on("SIGTERM", () => {', "	app.flushLogs();", "});", LISTEN]
			],
			[
				"a signal handler that does not use it",
				['process.on("SIGTERM", () => {', "	process.exit(0);", "});", LISTEN]
			],
			["other setup methods", ['app.setGlobalPrefix("api");', "app.enableCors();", LISTEN]]
		])("reports %s", (_, body) => {
			expect.assertions(1);

			expect(reported(main(...body))).toStrictEqual([missing("app")]);
		});

		it.each([
			[
				"a static method of a Nest package",
				'import { SwaggerModule } from "@nestjs/swagger";',
				'SwaggerModule.setup("docs", app, SwaggerModule.createDocument(app, config));'
			],
			[
				"a class of a Nest package",
				'import { IoAdapter } from "@nestjs/platform-socket.io";',
				"app.useWebSocketAdapter(new IoAdapter(app));"
			]
		])("reports an application passed to %s", (_, declaration, statement) => {
			expect.assertions(1);

			expect(reported(mainWith([declaration], statement, LISTEN))).toStrictEqual([missing("app")]);
		});
	});

	describe("when the application is passed to functions of the file that do not enable the hooks", () => {
		it("names the function", () => {
			expect.assertions(1);

			const code = mainWith(["function setup(app) {", "	app.enableCors();", "}"], "setup(app);", LISTEN);

			expect(reported(code)).toStrictEqual([missingAfterSetup("`setup()`")]);
		});

		it("names each function once", () => {
			expect.assertions(1);

			const code = mainWith(
				["function setup(app) {}", "const configure = (app) => {};"],
				"setup(app);",
				"configure(app);",
				"setup(app);",
				LISTEN
			);

			expect(reported(code)).toStrictEqual([missingAfterSetup("`setup()`, `configure()`")]);
		});

		it("reports a close() in such a function", () => {
			expect.assertions(1);

			const code = mainWith(
				["async function stop(app) {", "	await app.close();", "}"],
				LISTEN,
				"await stop(app);"
			);

			expect(reported(code)).toStrictEqual([missingAfterSetup("`stop()`")]);
		});
	});

	describe("when the hooks are enabled only under a condition", () => {
		it.each([
			[
				"an if without else",
				['if (process.env.NODE_ENV === "production") {', "	app.enableShutdownHooks();", "}"]
			],
			[
				"one branch of an if / else",
				["if (production) {", "	app.enableShutdownHooks();", "} else {", "	app.enableCors();", "}"]
			],
			["a logical expression", ["production && app.enableShutdownHooks();"]],
			["a loop", ["for (const signal of signals) {", "	app.enableShutdownHooks([signal]);", "}"]],
			["a catch clause", ["try {", "	configure();", "} catch {", "	app.enableShutdownHooks();", "}"]],
			[
				"a signal handler registered under a condition",
				["if (production) {", ...CLOSING_HANDLER.map((line) => `	${line}`), "}"]
			]
		])("has a message of its own for %s", (_, body) => {
			expect.assertions(1);

			expect(reported(main(...body, LISTEN))).toStrictEqual([CONDITIONAL]);
		});

		it.each([
			[
				"a function that enables them under a condition",
				["function setup(app) {", "	if (production) {", "		app.enableShutdownHooks();", "	}", "}"],
				["setup(app);"]
			],
			[
				"a function called under a condition",
				["function setup(app) {", "	app.enableShutdownHooks();", "}"],
				["if (production) {", "	setup(app);", "}"]
			]
		])("has the same message for %s", (_, declarations, body) => {
			expect.assertions(1);

			expect(reported(mainWith(declarations, ...body, LISTEN))).toStrictEqual([CONDITIONAL]);
		});

		it("offers no suggestion", () => {
			expect.assertions(1);

			const { messages } = lint(main("if (production) {", "	app.enableShutdownHooks();", "}", LISTEN));

			expect(messages.map((message) => message.suggestions ?? [])).toStrictEqual([[]]);
		});
	});

	describe("when the hooks are enabled whenever the application starts", () => {
		it.each([
			["a call before it starts", ["app.enableShutdownHooks();", LISTEN]],
			["a call after it started", [LISTEN, "app.enableShutdownHooks();"]],
			["a call it is started on", ["await app.enableShutdownHooks().listen(3000);"]],
			["a call with signals", ['app.enableShutdownHooks(["SIGTERM"]);', LISTEN]],
			[
				"a call in every branch of an if / else",
				[
					"if (hybrid) {",
					"	app.enableShutdownHooks();",
					"} else {",
					"	app.enableShutdownHooks();",
					"}",
					LISTEN
				]
			],
			[
				"a call under the condition it starts under",
				["if (ready) {", "	app.enableShutdownHooks();", `	${LISTEN}`, "}"]
			],
			[
				"a call after an exit that also precedes the start",
				["if (off) {", "	return;", "}", "app.enableShutdownHooks();", LISTEN]
			]
		])("accepts %s", (_, body) => {
			expect.assertions(1);

			expect(reported(main(...body))).toStrictEqual([]);
		});

		it("accepts a call chained on the creation", () => {
			expect.assertions(1);

			const code = lines(
				FACTORY_IMPORT,
				"const app = (await NestFactory.create(AppModule)).enableShutdownHooks();",
				LISTEN
			);

			expect(reported(code)).toStrictEqual([]);
		});

		it.each([
			["a function declaration", ["function setup(app) {", "	app.enableShutdownHooks();", "}"]],
			["a const arrow function", ["const setup = (app) => {", "	app.enableShutdownHooks();", "};"]],
			[
				"a function three calls deep",
				[
					"function setup(app) { second(app); }",
					"function second(app) { third(app); }",
					"function third(app) { app.enableShutdownHooks(); }"
				]
			]
		])("accepts a call in %s the application is passed to", (_, declarations) => {
			expect.assertions(1);

			expect(reported(mainWith(declarations, "setup(app);", LISTEN))).toStrictEqual([]);
		});
	});

	describe("when a signal handler always closes the application", () => {
		it.each([
			["process.on()", [...CLOSING_HANDLER, LISTEN]],
			[
				"process.once(), after the start",
				[LISTEN, 'process.once("SIGINT", async () => {', "	await app.close();", "});"]
			],
			[
				"a function registered by its name for two signals",
				[
					"const stop = async () => {",
					"	await app.close();",
					"};",
					'process.once("SIGTERM", stop);',
					'process.once("SIGINT", stop);',
					LISTEN
				]
			]
		])("accepts a handler registered with %s", (_, body) => {
			expect.assertions(1);

			expect(reported(main(...body))).toStrictEqual([]);
		});

		it("accepts a handler registered on the import of node:process", () => {
			expect.assertions(1);

			const code = mainWith(['import process from "node:process";'], ...CLOSING_HANDLER, LISTEN);

			expect(reported(code)).toStrictEqual([]);
		});

		it("accepts a handler that closes it through a function of the file", () => {
			expect.assertions(1);

			const code = mainWith(
				["async function shutdown(app) {", "	await app.close();", "}"],
				'process.on("SIGTERM", () => shutdown(app));',
				LISTEN
			);

			expect(reported(code)).toStrictEqual([]);
		});
	});

	describe("when what may cover the shutdown cannot be established", () => {
		it.each([
			["returned", [LISTEN, "return app;"]],
			["stored in a property", ["this.app = app;", LISTEN]],
			["destructured", ["const { httpAdapter } = app;", LISTEN]],
			["passed to a method", ["this.configure(app);", LISTEN]],
			["passed to an undeclared function", ["configure(app);", LISTEN]],
			["passed to a class of the project", ["new Gateway(app);", LISTEN]],
			["put in an array", ["const apps = [app];", LISTEN]]
		])("reports nothing for an application that is %s", (_, body) => {
			expect.assertions(1);

			expect(reported(main(...body))).toStrictEqual([]);
		});

		it("reports nothing for an application passed to an imported function no project gives", () => {
			expect.assertions(1);

			const code = mainWith(['import { setup } from "./setup";'], "setup(app);", LISTEN);

			expect(reported(code)).toStrictEqual([]);
		});

		it.each([
			["hooks enabled in a callback", ["later(() => app.enableShutdownHooks());", LISTEN]],
			[
				"hooks enabled after a possible exit that follows the start",
				[LISTEN, "if (off) {", "	return;", "}", "app.enableShutdownHooks();"]
			],
			[
				"hooks enabled on a connected microservice",
				["app.connectMicroservice(options).enableShutdownHooks();", "await app.startAllMicroservices();"]
			],
			[
				"a handler that closes under a condition",
				[
					'process.on("SIGTERM", () => {',
					"	if (idle) {",
					"		void app.close();",
					"	}",
					"});",
					LISTEN
				]
			],
			[
				"a closing handler for an event that is no signal",
				['process.on("exit", () => {', "	void app.close();", "});", LISTEN]
			],
			[
				"a closing handler for a signal the file does not show",
				["process.on(signal, () => {", "	void app.close();", "});", LISTEN]
			],
			[
				"a closing handler registered on another emitter",
				['emitter.on("SIGTERM", () => {', "	void app.close();", "});", LISTEN]
			],
			[
				"closing handlers registered for an array of signals",
				[
					'["SIGTERM", "SIGINT"].forEach((signal) => {',
					"	process.on(signal, () => app.close());",
					"});",
					LISTEN
				]
			]
		])("reports nothing for %s", (_, body) => {
			expect.assertions(1);

			expect(reported(main(...body))).toStrictEqual([]);
		});

		it("reports nothing for hooks that may be enabled four calls deep", () => {
			expect.assertions(1);

			const code = mainWith(
				[
					"function setup(app) { second(app); }",
					"function second(app) { third(app); }",
					"function third(app) { fourth(app); }",
					"function fourth(app) { app.enableShutdownHooks(); }"
				],
				"setup(app);",
				LISTEN
			);

			expect(reported(code)).toStrictEqual([]);
		});
	});

	describe("when the file starts no application the rule follows", () => {
		it.each([
			[
				"an application that is only initialized",
				[FACTORY_IMPORT, "const app = await NestFactory.create(AppModule);", "await app.init();"]
			],
			[
				"a standalone application context",
				[
					FACTORY_IMPORT,
					"const app = await NestFactory.createApplicationContext(AppModule);",
					"await app.init();"
				]
			],
			[
				"a NestFactory of another package",
				['import { NestFactory } from "./factory";', "const app = await NestFactory.create(AppModule);", LISTEN]
			],
			[
				"a testing application",
				[
					'import { Test } from "@nestjs/testing";',
					"const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();",
					"const app = moduleRef.createNestApplication();",
					LISTEN
				]
			],
			[
				"an exported application",
				[FACTORY_IMPORT, "export const app = await NestFactory.create(AppModule);", LISTEN]
			],
			[
				"an application started in a promise callback",
				[FACTORY_IMPORT, "NestFactory.create(AppModule).then((app) => app.listen(3000));"]
			],
			[
				"an application held by a variable of the file and created in a function",
				[
					FACTORY_IMPORT,
					"let app;",
					"async function bootstrap() {",
					"	app = await NestFactory.create(AppModule);",
					`	${LISTEN}`,
					"}"
				]
			]
		])("reports nothing for %s", (_, code) => {
			expect.assertions(1);

			expect(reported(lines(...code))).toStrictEqual([]);
		});
	});

	describe("the suggestion", () => {
		it("offers to enable the hooks before the statement that starts the application", () => {
			expect.assertions(1);

			const [message] = lint(main(LISTEN)).messages;

			expect(message?.suggestions).toMatchObject([
				{ desc: "Call `app.enableShutdownHooks()` before this statement." }
			]);
		});

		it("gives code the rule no longer reports", () => {
			expect.assertions(2);

			const code = main("app.enableCors();", LISTEN);
			const applied = lint(code).messages.map((message) => applySuggestion(code, message));

			expect(applied).toStrictEqual([main("app.enableCors();", "app.enableShutdownHooks();", LISTEN)]);
			expect(applied.flatMap(reported)).toStrictEqual([]);
		});

		it.each([
			[
				"a start that is no statement of a block",
				lines(FACTORY_IMPORT, "const app = await NestFactory.create(AppModule);", `if (ready) ${LISTEN}`)
			],
			[
				"an application started where it is created",
				lines(FACTORY_IMPORT, "(await NestFactory.create(AppModule)).listen(3000);")
			],
			["an application passed to a function", mainWith(["function setup(app) {}"], "setup(app);", LISTEN)]
		])("is not offered for %s", (_, code) => {
			expect.assertions(1);

			expect(lint(code).messages.map((message) => message.suggestions ?? [])).toStrictEqual([[]]);
		});
	});

	describe("in a TypeScript project whose entry file passes the application to a setup function of another file", () => {
		it("accepts the function that enables the hooks", () => {
			expect.assertions(1);

			expect(projectLint("main.ts").messages).toStrictEqual([]);
		});

		it.each([
			["re-exported by a barrel", "./setup/index.js"],
			["that enables them in a second function of a third file", "./setup/chained.setup.js"],
			["that registers a signal handler that closes the application", "./setup/signal.setup.js"]
		])("accepts a function %s", (_, setupModule) => {
			expect.assertions(1);

			expect(reportedWith(setupModule)).toStrictEqual([]);
		});

		it("reports the function that does not enable them", () => {
			expect.assertions(1);

			expect(reportedWith("./setup/bare.setup.js")).toStrictEqual([
				missingAfterSetup("`setupHttpApplication()`")
			]);
		});

		it("reports the function that enables them under a condition", () => {
			expect.assertions(1);

			expect(reportedWith("./setup/conditional.setup.js")).toStrictEqual([CONDITIONAL]);
		});

		it.each([
			["lets the application escape", "./setup/escaping.setup.js"],
			["only a declaration file declares", "./vendor/setup.js"],
			["no file declares", "./setup/missing.setup.js"]
		])("reports nothing for a function that %s", (_, setupModule) => {
			expect.assertions(1);

			expect(reportedWith(setupModule)).toStrictEqual([]);
		});

		it("reports the saved entry file whose function does not enable them", () => {
			expect.assertions(1);

			const { messages } = projectLint("reported.main.ts");

			expect(messages.map((message) => message.message)).toStrictEqual([
				missingAfterSetup("`setupHttpApplication()`")
			]);
		});

		it("accepts an entry file a function of its own covers, beside an imported one that does not", () => {
			expect.assertions(1);

			expect(projectLint("decided.main.ts").messages).toStrictEqual([]);
		});
	});

	describe("with Oxlint", () => {
		it("reports an application that starts without shutdown hooks, without fixing it", () => {
			expect.assertions(2);

			const code = main(LISTEN);
			const result = lintWithOxlint("require-shutdown-hooks", code);

			expect(result.status).not.toBe(0);
			expect(result.output).toBe(code);
		});

		it.each([
			["an application that enables the hooks", main("app.enableShutdownHooks();", LISTEN)],
			["an application a signal handler closes", main(...CLOSING_HANDLER, LISTEN)]
		])("accepts %s", (_, code) => {
			expect.assertions(1);

			expect(lintWithOxlint("require-shutdown-hooks", code)).toStrictEqual({ output: code, status: 0 });
		});

		it("reports the entry file of a project whose setup function does not enable the hooks", () => {
			expect.assertions(1);

			expect(oxlintProjectMessages("reported.main.ts")).toStrictEqual([
				missingAfterSetup("`setupHttpApplication()`")
			]);
		});

		it("accepts the entry file of a project whose setup function enables them", () => {
			expect.assertions(1);

			expect(oxlintProjectMessages("main.ts")).toStrictEqual([]);
		});
	});
});
