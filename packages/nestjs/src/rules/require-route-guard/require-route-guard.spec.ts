import { lines } from "@gabroberge/oxlint-testing";
import { afterAll, describe, expect, it } from "vitest";

import { lintWithOxlint } from "../../testing/lint-with-oxlint";
import { requireRouteGuardRule } from "./require-route-guard";
import { lint } from "./testing/lint";
import { openApplication } from "./testing/open-application";
import { oxlintProjectMessages } from "./testing/oxlint-project-messages";
import { projectMessages } from "./testing/project-messages";

interface Route {
	classDecorators?: string[];
	decorators?: string[];
	heritage?: string;
}

const RULE_ID = "nestjs/require-route-guard";

const noGuard = { messageId: "noGuard", ruleId: RULE_ID };

const IMPORTS = [
	'import { Controller, Delete, Get, UseGuards, UseInterceptors } from "@nestjs/common";',
	'import { MessagePattern } from "@nestjs/microservices";'
];

const CONFIGURED = { guardDecorators: ["Auth"], publicDecorators: ["Public"] };

const REMEDY =
	"Add `@UseGuards()`, register a global guard, or mark the route as public with a decorator listed in `publicDecorators`.";

const PROVIDED_GUARD = "{ provide: APP_GUARD, useClass: AuthGuard }";

const REGISTERED_GUARD = "	app.useGlobalGuards(new AuthGuard());";

/** The file of the fixture project whose content the cases replace: its saved content has the rule read the project. */
const EDITED_FILE = "src/open.app.ts";

/** A `users` controller whose handler `remove` and whose class have the decorators given. */
function controller({ classDecorators = [], decorators = [], heritage = "" }: Route): string {
	return lines(
		...IMPORTS,
		"",
		'@Controller("users")',
		...classDecorators,
		`export class UsersController ${heritage}{`,
		'\t@Delete(":id")',
		...decorators.map((decorator) => `\t${decorator}`),
		"\tremove() {}",
		"}"
	);
}

/** The messages for an application written in place of the edited file of the fixture project. */
function reportedFor(application: Parameters<typeof openApplication>[0]): string[] {
	return projectMessages("project", EDITED_FILE, openApplication(application));
}

/** The message for a handler the file shows no guard for, when no application has a say. */
function unguarded(handler: string): string {
	return `\`${handler}\` has no guard, on the handler or on its controller. Add \`@UseGuards()\`, or mark the route as public with a decorator listed in \`publicDecorators\`.`;
}

/** The message for a handler that the application of root `application` serves without a guard. */
function unguardedIn(handler: string, application: string): string {
	return `\`${handler}\` has no guard: none on the handler or its controller, and the application \`${application}\` registers no global guard. ${REMEDY}`;
}

describe("require-route-guard", () => {
	describe("meta", () => {
		it("warns by default", () => {
			expect.assertions(1);

			expect(requireRouteGuardRule.defaultSeverity).toBe("warn");
		});

		it("is not recommended", () => {
			expect.assertions(1);

			expect(requireRouteGuardRule.meta?.docs?.recommended).toBe(false);
		});

		it("offers neither a fix nor a suggestion", () => {
			expect.assertions(2);

			expect(requireRouteGuardRule.meta?.fixable).toBeUndefined();
			expect(requireRouteGuardRule.meta?.hasSuggestions).toBeUndefined();
		});
	});

	describe("when neither the handler nor its controller declares a guard", () => {
		it("reports the name of the handler", () => {
			expect.assertions(2);

			const code = controller({});
			const result = lint(code);

			expect(result.messages).toMatchObject([
				{
					...noGuard,
					column: 2,
					endColumn: 8,
					line: 7,
					message:
						"`remove` has no guard, on the handler or on its controller. Add `@UseGuards()`, or mark the route as public with a decorator listed in `publicDecorators`."
				}
			]);
			expect(result.output).toBe(code);
		});

		it.each([
			["@UseGuards() without a guard on the handler", { decorators: ["@UseGuards()"] }],
			["@UseGuards() without a guard on the class", { classDecorators: ["@UseGuards()"] }],
			["another NestJS decorator", { decorators: ["@UseInterceptors(LoggingInterceptor)"] }],
			["a decorator the options do not list", { decorators: ['@Auth("admin")'] }]
		])("reports a handler with %s", (_, route) => {
			expect.assertions(1);

			expect(lint(controller(route)).messages).toMatchObject([noGuard]);
		});

		it("reports the unguarded handlers beside a guarded one", () => {
			expect.assertions(1);

			const code = lines(
				...IMPORTS,
				"",
				'@Controller("users")',
				"export class UsersController {",
				"\t@Get()",
				"\t@UseGuards(AuthGuard)",
				"\tfindAll() {}",
				"",
				'\t@Get(":id")',
				"\tfindOne() {}",
				"",
				'\t@Delete(":id")',
				"\tremove() {}",
				"}"
			);

			expect(lint(code).messages).toMatchObject([
				{ ...noGuard, line: 11, message: expect.stringContaining("`findOne` has no guard") as string },
				{ ...noGuard, line: 14, message: expect.stringContaining("`remove` has no guard") as string }
			]);
		});
	});

	describe("when @UseGuards() declares a guard", () => {
		it.each([
			["on the handler", { decorators: ["@UseGuards(AuthGuard)"] }],
			["on the class", { classDecorators: ["@UseGuards(AuthGuard)"] }],
			["given as an instance", { decorators: ["@UseGuards(new RolesGuard())"] }]
		])("accepts a guard %s", (_, route) => {
			expect.assertions(1);

			expect(lint(controller(route)).messages).toStrictEqual([]);
		});

		it("accepts a guard above the HTTP method decorator", () => {
			expect.assertions(1);

			const code = lines(
				...IMPORTS,
				"",
				"@Controller()",
				"export class UsersController {",
				"\t@UseGuards(AuthGuard)",
				"\t@Get()",
				"\tfindAll() {}",
				"}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when a configured decorator is on the handler or on the class", () => {
		it.each([
			["a guard decorator on the handler", { decorators: ['@Auth("admin")'] }],
			["a guard decorator on the class", { classDecorators: ['@Auth("admin")'] }],
			["a public decorator on the handler", { decorators: ["@Public()"] }],
			["a public decorator on the class", { classDecorators: ["@Public()"] }],
			["a decorator written without a call", { decorators: ["@Public"] }]
		])("accepts %s", (_, route) => {
			expect.assertions(1);

			expect(lint(controller(route), CONFIGURED).messages).toStrictEqual([]);
		});

		it("still reports a handler without any of them", () => {
			expect.assertions(1);

			expect(lint(controller({ decorators: ['@Roles("admin")'] }), CONFIGURED).messages).toMatchObject([noGuard]);
		});
	});

	describe("when the controller extends a class", () => {
		it("reports nothing, since the guards of the base class are inherited", () => {
			expect.assertions(1);

			expect(lint(controller({ heritage: "extends CrudController " })).messages).toStrictEqual([]);
		});
	});

	describe("when the method is not an HTTP handler of a controller", () => {
		it.each([
			["a microservice handler", '@Controller("users")', '@MessagePattern("users.remove")'],
			["a method without a decorator", '@Controller("users")', ""],
			["a class without @Controller", "@Injectable()", '@Delete(":id")']
		])("reports nothing for %s", (_, classDecorator, decorator) => {
			expect.assertions(1);

			const code = lines(
				...IMPORTS,
				"",
				classDecorator,
				"export class UsersController {",
				`\t${decorator}`,
				"\tremove() {}",
				"}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("the files of a TypeScript project with several applications", { timeout: 120_000 }, () => {
		it("reports the handlers an application serves without any guard, and names its root module", () => {
			expect.assertions(1);

			expect(projectMessages("project", "src/users.controller.ts")).toStrictEqual([
				unguardedIn("findAll", "AppModule"),
				unguardedIn("remove", "AppModule"),
				unguardedIn("list", "AppModule")
			]);
		});

		it("accepts a controller of the same name that an application with a global guard serves", () => {
			expect.assertions(1);

			expect(projectMessages("project", "src/guarded/users.controller.ts")).toStrictEqual([]);
		});

		it("reports a controller two applications serve for the one without a global guard", () => {
			expect.assertions(1);

			expect(projectMessages("project", "src/shared.controller.ts")).toStrictEqual([
				unguardedIn("status", "AppModule")
			]);
		});

		it("accepts a controller guarded on its class", () => {
			expect.assertions(1);

			expect(projectMessages("project", "src/decided.controller.ts")).toStrictEqual([]);
		});

		it.each([
			["no module lists", "src/library.controller.ts"],
			["only a microservice serves", "src/worker.app.ts"]
		])("reads alone the file of a controller that %s", (_, path) => {
			expect.assertions(1);

			expect(projectMessages("project", path)).toStrictEqual([unguarded("list")]);
		});
	});

	describe("the files of a monorepo of two applications that share a library", { timeout: 120_000 }, () => {
		it("reports the shared controller for the application without a global guard", () => {
			expect.assertions(1);

			expect(projectMessages("monorepo", "libs/users/src/users.controller.ts")).toStrictEqual([
				unguardedIn("findAll", "AdminModule")
			]);
		});

		it("accepts a controller of the application with a global guard", () => {
			expect.assertions(1);

			expect(projectMessages("monorepo", "apps/api/src/billing.controller.ts")).toStrictEqual([]);
		});

		it("reports a controller of the other application, which that guard does not cover", () => {
			expect.assertions(1);

			expect(projectMessages("monorepo", "apps/admin/src/audit.controller.ts")).toStrictEqual([
				unguardedIn("entries", "AdminModule")
			]);
		});
	});

	describe("an application written in a file of a project", { timeout: 120_000 }, () => {
		// Workspace lifecycle cleanup: the saved file is restored once, when every editing case is done, so the
		// program is not rebuilt between cases. Each case replaces the whole content of the edited file.
		// eslint-disable-next-line vitest/no-hooks -- restoring after each case would rebuild the program every time
		afterAll(() => {
			projectMessages("project", EDITED_FILE);
		});

		describe("when a module provides APP_GUARD of @nestjs/core", () => {
			it.each([
				["its root module", `controllers: [OpenController], providers: [${PROVIDED_GUARD}]`],
				["a module two imports below the root", "controllers: [OpenController], imports: [SecurityModule]"],
				[
					"a dynamic module whose static method is called",
					"controllers: [OpenController], imports: [OptionalSecurityModule.forRoot()]"
				],
				[
					"an alias of the token",
					"controllers: [OpenController], providers: [{ provide: GUARD_TOKEN, useValue: new AuthGuard() }]"
				],
				[
					"a factory",
					"controllers: [OpenController], providers: [{ provide: APP_GUARD, useFactory: () => new AuthGuard() }]"
				],
				[
					"an existing provider",
					"controllers: [OpenController], providers: [AuthGuard, { provide: APP_GUARD, useExisting: AuthGuard }]"
				]
			])("accepts the handler with the guard in %s", (_, metadata) => {
				expect.assertions(1);

				expect(reportedFor({ metadata })).toStrictEqual([]);
			});
		});

		describe("when every module is read and none provides it", () => {
			it.each([
				["no provider", "controllers: [OpenController]"],
				[
					"a dynamic module imported by name",
					"controllers: [OpenController], imports: [OptionalSecurityModule]"
				],
				[
					"a provider under a string of that name",
					'controllers: [OpenController], providers: [{ provide: "APP_GUARD", useClass: AuthGuard }]'
				],
				[
					"a provider under a local symbol of that name",
					"controllers: [OpenController], providers: [{ provide: LOCAL_GUARD, useClass: AuthGuard }]"
				]
			])("reports the handler with %s", (_, metadata) => {
				expect.assertions(1);

				expect(reportedFor({ metadata })).toStrictEqual([unguardedIn("find", "OpenModule")]);
			});
		});

		describe("when a module that may provide it cannot be read", () => {
			it.each([
				["imports a call builds", "controllers: [OpenController], imports: build()"],
				[
					"a conditional import",
					"controllers: [OpenController], imports: [enabled ? SecurityModule : AuthModule]"
				],
				["providers a call builds", "controllers: [OpenController], providers: build()"],
				["a spread in providers", "controllers: [OpenController], providers: [AuthGuard, ...build()]"],
				[
					"a token re-exported by a file of the project",
					"controllers: [OpenController], providers: [{ provide: BARREL_GUARD, useClass: AuthGuard }]"
				]
			])("reports nothing with %s", (_, metadata) => {
				expect.assertions(1);

				expect(reportedFor({ metadata })).toStrictEqual([]);
			});
		});

		describe("when the bootstrap code calls useGlobalGuards() with a guard on every run", () => {
			it.each([
				["on the application", [REGISTERED_GUARD]],
				["in a setup function of another file", ["	setupGuards(app);"]]
			])("accepts the handler with the call %s", (_, statements) => {
				expect.assertions(1);

				expect(reportedFor({ statements })).toStrictEqual([]);
			});
		});

		describe("when the bootstrap code registers no guard", () => {
			it.each([
				["a call without arguments", ["	app.useGlobalGuards();"]],
				["a setup function that registers none", ["	setupWithoutGuards(app);"]]
			])("reports the handler with %s", (_, statements) => {
				expect.assertions(1);

				expect(reportedFor({ statements })).toStrictEqual([unguardedIn("find", "OpenModule")]);
			});
		});

		describe("when the bootstrap code may register a guard", () => {
			it.each([
				["a call under a condition", ["	if (enabled) {", `	${REGISTERED_GUARD}`, "	}"]],
				["a setup function that registers one under a condition", ["	setupOptionalGuards(app, enabled);"]],
				[
					"a setup function called under a condition",
					["	if (enabled) {", "		setupGuards(app);", "	}"]
				],
				["a function without a body", ["	register(app);"]],
				["a call in a callback", ["	queueMicrotask(() => {", `	${REGISTERED_GUARD}`, "	});"]]
			])("reports nothing with %s", (_, statements) => {
				expect.assertions(1);

				expect(reportedFor({ statements })).toStrictEqual([]);
			});

			it.each([
				["returned", ["export function createOpen() {", "	return NestFactory.create(OpenModule);", "}"]],
				["exported", ["export const open = await NestFactory.create(OpenModule);"]],
				[
					"received in a promise callback",
					["export const started = NestFactory.create(OpenModule).then((app) => app.listen(3002));"]
				]
			])("reports nothing for an application that is %s", (_, start) => {
				expect.assertions(1);

				expect(reportedFor({ start })).toStrictEqual([]);
			});
		});

		describe("when the controller extends a class", () => {
			it.each([
				["a class of another file under @UseGuards()", "extends SecuredController "],
				["a class that extends such a class", "extends DeepController "],
				["such a class imported under another name through a barrel", "extends Secured "]
			])("accepts the handler for %s", (_, heritage) => {
				expect.assertions(1);

				expect(reportedFor({ heritage })).toStrictEqual([]);
			});

			it("reports the handler for a base class without a guard", () => {
				expect.assertions(1);

				expect(reportedFor({ heritage: "extends PlainController " })).toStrictEqual([
					unguardedIn("find", "OpenModule")
				]);
			});

			it.each([
				["a base class under a decorator of the project", "extends AuditedController "],
				["the result of a call", "extends Mixin() "]
			])("reports nothing for %s", (_, heritage) => {
				expect.assertions(1);

				expect(reportedFor({ heritage })).toStrictEqual([]);
			});
		});

		describe("when the applications that serve the controller cannot be told", () => {
			it.each([
				["a root module a call gives", { start: ["export const open = NestFactory.create(pick());"] }],
				[
					"another application with an import that cannot be read",
					{
						after: [
							"@Module({ imports: build() })",
							"export class AdminModule {}",
							"export const admin = NestFactory.create(AdminModule);"
						]
					}
				],
				["controllers a call builds", { metadata: "controllers: build()" }]
			])("reports nothing with %s", (_, application) => {
				expect.assertions(1);

				expect(reportedFor(application)).toStrictEqual([]);
			});
		});

		describe("when a second application imports the module of the controller", () => {
			it("reports the handler for the first one when the second provides a guard", () => {
				expect.assertions(1);

				const reported = reportedFor({
					after: [
						`@Module({ imports: [OpenModule], providers: [${PROVIDED_GUARD}] })`,
						"export class AdminModule {}",
						"export const admin = NestFactory.create(AdminModule);"
					]
				});

				expect(reported).toStrictEqual([unguardedIn("find", "OpenModule")]);
			});

			it("names both applications when neither registers a guard", () => {
				expect.assertions(1);

				const reported = reportedFor({
					after: [
						"@Module({ imports: [OpenModule] })",
						"export class AdminModule {}",
						"export async function startAdmin() {",
						"	const app = await NestFactory.create(AdminModule);",
						"	await app.listen(3003);",
						"}"
					]
				});

				expect(reported).toStrictEqual([
					`\`find\` has no guard: none on the handler or its controller, and the applications \`AdminModule\`, \`OpenModule\` register no global guard. ${REMEDY}`
				]);
			});
		});

		describe("when no HTTP application serves the controller", () => {
			it.each([
				["a controller no module lists", { metadata: "" }],
				[
					"a module only a microservice is created from",
					{ start: ["export const worker = NestFactory.createMicroservice(OpenModule, {});"] }
				]
			])("reads the file alone and reports %s", (_, application) => {
				expect.assertions(1);

				expect(reportedFor(application)).toStrictEqual([unguarded("find")]);
			});

			it("reports nothing for a controller that extends a class, whatever the class", () => {
				expect.assertions(1);

				expect(reportedFor({ heritage: "extends PlainController ", metadata: "" })).toStrictEqual([]);
			});
		});

		describe("when an unsaved edit of the file adds a provider under APP_GUARD", () => {
			it("accepts the handler, and reports it again once the file is linted as saved", () => {
				expect.assertions(3);

				const before = projectMessages("project", EDITED_FILE);
				const edited = reportedFor({
					metadata: `controllers: [OpenController], providers: [${PROVIDED_GUARD}]`
				});
				const after = projectMessages("project", EDITED_FILE);

				expect(before).toStrictEqual([unguardedIn("find", "OpenModule")]);
				expect(edited).toStrictEqual([]);
				expect(after).toStrictEqual(before);
			});
		});
	});

	describe("with Oxlint", () => {
		it.each([
			["a handler without a guard", controller({})],
			["a handler with @UseGuards() without a guard", controller({ decorators: ["@UseGuards()"] })]
		])("reports %s, without fixing it", (_, code) => {
			expect.assertions(2);

			const result = lintWithOxlint("require-route-guard", code);

			expect(result.status).not.toBe(0);
			expect(result.output).toBe(code);
		});

		it.each([
			["a guard on the handler", controller({ decorators: ["@UseGuards(AuthGuard)"] })],
			["a guard on the class", controller({ classDecorators: ["@UseGuards(AuthGuard)"] })],
			["a controller that extends a class", controller({ heritage: "extends CrudController " })]
		])("accepts %s", (_, code) => {
			expect.assertions(1);

			expect(lintWithOxlint("require-route-guard", code)).toStrictEqual({ output: code, status: 0 });
		});

		it("reports the handlers an application of a project serves without any guard", { timeout: 60_000 }, () => {
			expect.assertions(1);

			expect(oxlintProjectMessages("project", "src/users.controller.ts").toSorted()).toStrictEqual(
				[
					unguardedIn("findAll", "AppModule"),
					unguardedIn("remove", "AppModule"),
					unguardedIn("list", "AppModule")
				].toSorted()
			);
		});

		it(
			"reports a controller two applications of a monorepo share for the one without a global guard",
			{ timeout: 60_000 },
			() => {
				expect.assertions(1);

				expect(oxlintProjectMessages("monorepo", "libs/users/src/users.controller.ts")).toStrictEqual([
					unguardedIn("findAll", "AdminModule")
				]);
			}
		);

		it.each([
			["an application with a global guard serves", "src/guarded/users.controller.ts"],
			["is guarded on its class", "src/decided.controller.ts"]
		])("accepts a controller of a project that %s", { timeout: 60_000 }, (_, path) => {
			expect.assertions(1);

			expect(oxlintProjectMessages("project", path)).toStrictEqual([]);
		});

		it("accepts the decorators listed in the options", () => {
			expect.assertions(1);

			const code = controller({ classDecorators: ['@Auth("admin")'], decorators: ["@Public()"] });
			const result = lintWithOxlint("require-route-guard", code, [CONFIGURED]);

			expect(result).toStrictEqual({ output: code, status: 0 });
		});
	});
});
