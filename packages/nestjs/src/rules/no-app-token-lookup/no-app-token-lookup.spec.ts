import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { lintWithOxlint } from "../../testing/lint-with-oxlint";
import { noAppTokenLookupRule } from "./no-app-token-lookup";
import { lint } from "./testing/lint";

const RULE_ID = "nestjs/no-app-token-lookup";

const injection = { messageId: "injection", ruleId: RULE_ID };

const lookup = { messageId: "lookup", ruleId: RULE_ID };

const IMPORTS = [
	'import { Inject, Injectable, Module } from "@nestjs/common";',
	'import type { INestApplication, NestInterceptor } from "@nestjs/common";',
	'import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE, ModuleRef, NestFactory } from "@nestjs/core";',
	'import { Test } from "@nestjs/testing";'
];

const TOKENS = [
	["APP_FILTER", "filter"],
	["APP_GUARD", "guard"],
	["APP_INTERCEPTOR", "interceptor"],
	["APP_PIPE", "pipe"]
] as const;

/** A file that looks `token` up on an application created by `NestFactory`. */
function applicationLookup(token: string): string {
	return lines(...IMPORTS, "const app = await NestFactory.create(AppModule);", `const enhancer = app.get(${token});`);
}

/** A file with a class whose constructor has the parameter `parameter`. */
function constructorFile(parameter: string): string {
	return lines(...IMPORTS, "@Injectable()", "export class AuditService {", `\tconstructor(${parameter}) {}`, "}");
}

/** A file with a module whose only provider is a factory with `inject`. */
function factoryFile(inject: string): string {
	return lines(
		...IMPORTS,
		"@Module({",
		`\tproviders: [{ provide: AUDIT, useFactory: (enhancer: unknown) => new Audit(enhancer), inject: ${inject} }]`,
		"})",
		"export class AppModule {}"
	);
}

function injectionMessage(token: string, enhancer: string): string {
	return `\`${token}\` registers a global ${enhancer} and cannot be injected. Register the ${enhancer} under its own token as well, with \`useExisting\`, and inject that token.`;
}

function lookupMessage(token: string, enhancer: string): string {
	return `\`${token}\` registers a global ${enhancer} and cannot be looked up. Register the ${enhancer} under its own token as well, with \`useExisting\`, and look that token up.`;
}

/** A file with a service that holds `member` and looks `APP_GUARD` up through `receiver`. */
function serviceLookup(member: string, receiver: string): string {
	return lines(
		...IMPORTS,
		"@Injectable()",
		"export class AuditService {",
		member,
		"\tguard() {",
		`\t\treturn ${receiver}.get(APP_GUARD, { strict: false });`,
		"\t}",
		"}"
	);
}

describe("no-app-token-lookup", () => {
	describe("meta", () => {
		it("errors by default", () => {
			expect.assertions(1);

			expect(noAppTokenLookupRule.defaultSeverity).toBe("error");
		});

		it("is recommended", () => {
			expect.assertions(1);

			expect(noAppTokenLookupRule.meta?.docs?.recommended).toBe(true);
		});

		it("offers neither a fix nor a suggestion", () => {
			expect.assertions(2);

			expect(noAppTokenLookupRule.meta?.fixable).toBeUndefined();
			expect(noAppTokenLookupRule.meta?.hasSuggestions).toBeUndefined();
		});
	});

	describe("when a token is the argument of @Inject()", () => {
		it("reports the token, without fixing it", () => {
			expect.assertions(2);

			const code = constructorFile("@Inject(APP_INTERCEPTOR) private readonly interceptor: NestInterceptor");
			const result = lint(code);

			expect(result.messages).toMatchObject([
				{
					...injection,
					column: 22,
					endColumn: 37,
					line: 7,
					message: injectionMessage("APP_INTERCEPTOR", "interceptor")
				}
			]);
			expect(result.output).toBe(code);
		});

		it.each(TOKENS)("reports %s as a global %s", (token, enhancer) => {
			expect.assertions(1);

			const code = constructorFile(`@Inject(${token}) enhancer: unknown`);

			expect(lint(code).messages).toMatchObject([{ ...injection, message: injectionMessage(token, enhancer) }]);
		});

		it("reports the token on a property", () => {
			expect.assertions(1);

			const code = lines(
				...IMPORTS,
				"@Injectable()",
				"export class AuditService {",
				"\t@Inject(APP_GUARD)",
				"\tprivate readonly guard!: unknown;",
				"}"
			);

			expect(lint(code).messages).toMatchObject([{ ...injection, line: 7 }]);
		});

		it.each([
			["an alias", 'import { APP_GUARD as GUARD } from "@nestjs/core";', "@Inject(GUARD) guard: unknown"],
			["a namespace import", 'import * as core from "@nestjs/core";', "@Inject(core.APP_GUARD) guard: unknown"]
		])("follows %s of the token", (_, declaration, parameter) => {
			expect.assertions(1);

			const code = lines(
				'import { Inject } from "@nestjs/common";',
				declaration,
				"export class AuditService {",
				`\tconstructor(${parameter}) {}`,
				"}"
			);

			expect(lint(code).messages).toMatchObject([
				{ ...injection, message: injectionMessage("APP_GUARD", "guard") }
			]);
		});

		it.each([
			["another token", constructorFile("@Inject(ROLES_GUARD) guard: unknown")],
			["@Inject() without a token", constructorFile("@Inject() guard: RolesGuard")],
			[
				"a local constant named like a token",
				lines(
					'import { Inject } from "@nestjs/common";',
					'const APP_GUARD = "APP_GUARD";',
					"export class AuditService {",
					"\tconstructor(@Inject(APP_GUARD) guard: unknown) {}",
					"}"
				)
			],
			[
				"an Inject of another package",
				lines(
					'import { APP_GUARD } from "@nestjs/core";',
					'import { Inject } from "./decorators";',
					"export class AuditService {",
					"\tconstructor(@Inject(APP_GUARD) guard: unknown) {}",
					"}"
				)
			]
		])("does not report %s", (_, code) => {
			expect.assertions(1);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when a token is in the inject of a factory provider", () => {
		it("reports the token, without fixing it", () => {
			expect.assertions(2);

			const code = factoryFile("[APP_GUARD]");
			const result = lint(code);

			expect(result.messages).toMatchObject([
				{ ...injection, column: 97, endColumn: 106, line: 6, message: injectionMessage("APP_GUARD", "guard") }
			]);
			expect(result.output).toBe(code);
		});

		it.each(TOKENS)("reports %s as a global %s", (token, enhancer) => {
			expect.assertions(1);

			const code = factoryFile(`[${token}]`);

			expect(lint(code).messages).toMatchObject([{ ...injection, message: injectionMessage(token, enhancer) }]);
		});

		it("reports each token among other tokens", () => {
			expect.assertions(1);

			const code = factoryFile("[ConfigService, APP_PIPE, { token: APP_FILTER, optional: true }]");

			expect(lint(code).messages).toMatchObject([
				{ ...injection, message: injectionMessage("APP_PIPE", "pipe") },
				{ ...injection, message: injectionMessage("APP_FILTER", "filter") }
			]);
		});

		it("reports the token of a provider object outside a module", () => {
			expect.assertions(1);

			const code = lines(
				...IMPORTS,
				"export const auditProvider = { provide: AUDIT, useFactory: (guard: unknown) => guard, inject: [APP_GUARD] };"
			);

			expect(lint(code).messages).toMatchObject([{ ...injection, line: 5 }]);
		});

		it.each([
			[
				"the token as the provide of a provider",
				lines(
					...IMPORTS,
					"@Module({",
					"\tproviders: [RolesGuard, { provide: APP_GUARD, useExisting: RolesGuard }]",
					"})",
					"export class AppModule {}"
				)
			],
			[
				"the token as the provide of a factory",
				lines(
					...IMPORTS,
					"@Module({",
					"\tproviders: [{ provide: APP_GUARD, useFactory: (roles: RolesGuard) => roles, inject: [RolesGuard] }]",
					"})",
					"export class AppModule {}"
				)
			],
			[
				"an inject beside no useFactory",
				lines(...IMPORTS, "export const options = { provide: AUDIT, inject: [APP_GUARD] };")
			],
			[
				"an inject beside no provide",
				lines(...IMPORTS, "export const options = { useFactory: () => undefined, inject: [APP_GUARD] };")
			],
			["a token in an array that is no inject", lines(...IMPORTS, "export const tokens = [APP_GUARD, APP_PIPE];")]
		])("does not report %s", (_, code) => {
			expect.assertions(1);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when a token is looked up on a container the file creates", () => {
		it("reports the token, without fixing it", () => {
			expect.assertions(2);

			const code = applicationLookup("APP_GUARD");
			const result = lint(code);

			expect(result.messages).toMatchObject([
				{ ...lookup, column: 26, endColumn: 35, line: 6, message: lookupMessage("APP_GUARD", "guard") }
			]);
			expect(result.output).toBe(code);
		});

		it.each(TOKENS)("reports %s as a global %s", (token, enhancer) => {
			expect.assertions(1);

			expect(lint(applicationLookup(token)).messages).toMatchObject([
				{ ...lookup, message: lookupMessage(token, enhancer) }
			]);
		});

		it.each([
			["resolve", ["const app = await NestFactory.create(AppModule);", "await app.resolve(APP_GUARD);"]],
			[
				"an application context",
				["const context = await NestFactory.createApplicationContext(AppModule);", "context.get(APP_GUARD);"]
			],
			[
				"a microservice",
				["const service = await NestFactory.createMicroservice(AppModule);", "service.get(APP_GUARD);"]
			],
			[
				"a compiled testing module",
				["const moduleRef = await Test.createTestingModule({}).compile();", "moduleRef.get(APP_GUARD);"]
			],
			[
				"an application created from a testing module",
				[
					"const moduleRef = await Test.createTestingModule({}).compile();",
					"const app = moduleRef.createNestApplication();",
					"app.get(APP_GUARD);"
				]
			],
			[
				"a selected module",
				["const app = await NestFactory.create(AppModule);", "app.select(AppModule).get(APP_GUARD);"]
			],
			["a factory call used in place", ["(await NestFactory.create(AppModule)).get(APP_GUARD);"]]
		])("reports a lookup through %s", (_, code) => {
			expect.assertions(1);

			expect(lint(lines(...IMPORTS, ...code)).messages).toMatchObject([lookup]);
		});

		it.each([
			[
				"an alias",
				'import { APP_GUARD as GUARD, NestFactory } from "@nestjs/core";',
				"(await NestFactory.create(AppModule)).get(GUARD);"
			],
			[
				"a namespace import",
				'import * as core from "@nestjs/core";',
				"(await core.NestFactory.create(AppModule)).get(core.APP_GUARD);"
			]
		])("follows %s of the token", (_, declaration, call) => {
			expect.assertions(1);

			expect(lint(lines(declaration, call)).messages).toMatchObject([
				{ ...lookup, message: lookupMessage("APP_GUARD", "guard") }
			]);
		});
	});

	describe("when a token is looked up on a receiver annotated with a container type", () => {
		it.each([
			["a property", "\tprivate readonly moduleRef!: ModuleRef;"],
			["a parameter property", "\tconstructor(private readonly moduleRef: ModuleRef) {}"]
		])("reports a lookup through this for %s", (_, member) => {
			expect.assertions(1);

			expect(lint(serviceLookup(member, "this.moduleRef")).messages).toMatchObject([
				{ ...lookup, message: lookupMessage("APP_GUARD", "guard") }
			]);
		});

		it("reports a lookup on a constructor parameter", () => {
			expect.assertions(1);

			const code = lines(
				...IMPORTS,
				"export class AuditService {",
				"\tconstructor(moduleRef: ModuleRef) {",
				"\t\tmoduleRef.get(APP_GUARD);",
				"\t}",
				"}"
			);

			expect(lint(code).messages).toMatchObject([{ ...lookup, line: 7 }]);
		});

		it("reports a lookup on a variable assigned later", () => {
			expect.assertions(1);

			const code = lines(
				...IMPORTS,
				"let app: INestApplication;",
				"export async function start(): Promise<void> {",
				"\tapp = await createApp();",
				"\tapp.get(APP_PIPE);",
				"}"
			);

			expect(lint(code).messages).toMatchObject([{ ...lookup, line: 8 }]);
		});
	});

	describe("when the file does not show that the receiver is a container", () => {
		it.each([
			[
				"a Map keyed by the tokens",
				['const labels = new Map([[APP_GUARD, "guard"]]);', "labels.get(APP_GUARD);"]
			],
			["a variable assigned from a helper", ["const app = await createApp();", "app.get(APP_GUARD);"]],
			["a container reached through another object", ["let context: Context;", "context.app.get(APP_GUARD);"]],
			[
				"a variable annotated with a local type of that name",
				["interface TestingModule {}", "let moduleRef: TestingModule;", "moduleRef.get(APP_GUARD);"]
			],
			["a function called by name", ["get(APP_GUARD);"]]
		])("does not report %s", (_, code) => {
			expect.assertions(1);

			expect(lint(lines(...IMPORTS, ...code)).messages).toStrictEqual([]);
		});

		it("does not report a field of another type", () => {
			expect.assertions(1);

			const code = serviceLookup("\tprivate readonly labels = new Map<symbol, string>();", "this.labels");

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when a container is used without looking a token up", () => {
		it.each([
			["a lookup of another token", "app.get(RolesGuard);"],
			["a token as the second argument", "app.get(RolesGuard, APP_GUARD);"],
			["another method of the container", "app.useGlobalGuards(APP_GUARD);"],
			["a computed method", 'app["get"](APP_GUARD);']
		])("does not report %s", (_, call) => {
			expect.assertions(1);

			const code = lines(...IMPORTS, "const app = await NestFactory.create(AppModule);", call);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("does not report a lookup of a local constant named like a token", () => {
			expect.assertions(1);

			const code = lines(
				'import { NestFactory } from "@nestjs/core";',
				'const APP_GUARD = Symbol("guard");',
				"const app = await NestFactory.create(AppModule);",
				"app.get(APP_GUARD);"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("with Oxlint", () => {
		it.each([
			["a lookup on a created application", applicationLookup("APP_GUARD")],
			[
				"a lookup through an annotated field",
				serviceLookup("\tconstructor(private readonly moduleRef: ModuleRef) {}", "this.moduleRef")
			],
			[
				"a lookup on an annotated variable",
				lines(...IMPORTS, "let app: INestApplication;", "app.get(APP_GUARD);")
			],
			["a token in @Inject()", constructorFile("@Inject(APP_INTERCEPTOR) interceptor: NestInterceptor")],
			["a token in the inject of a factory", factoryFile("[APP_GUARD]")]
		])("reports %s, without fixing it", (_, code) => {
			expect.assertions(2);

			const result = lintWithOxlint("no-app-token-lookup", code);

			expect(result.status).not.toBe(0);
			expect(result.output).toBe(code);
		});

		it.each([
			[
				"the token as the provide of a provider",
				lines(
					...IMPORTS,
					"@Module({",
					"\tproviders: [RolesGuard, { provide: APP_GUARD, useExisting: RolesGuard }]",
					"})",
					"export class AppModule {}"
				)
			],
			[
				"a Map keyed by the tokens",
				lines(...IMPORTS, 'const labels = new Map([[APP_GUARD, "guard"]]);', "labels.get(APP_GUARD);")
			],
			[
				"a variable assigned from a helper",
				lines(...IMPORTS, "const app = await createApp();", "app.get(APP_GUARD);")
			]
		])("accepts %s", (_, code) => {
			expect.assertions(1);

			expect(lintWithOxlint("no-app-token-lookup", code)).toStrictEqual({ output: code, status: 0 });
		});
	});
});
