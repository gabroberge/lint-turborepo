import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { lintWithOxlint } from "../../testing/lint-with-oxlint";
import { noDuplicateProviderTokenRule } from "./no-duplicate-provider-token";
import { lint } from "./testing/lint";

const RULE_ID = "nestjs/no-duplicate-provider-token";

const duplicateToken = { messageId: "duplicateToken", ruleId: RULE_ID };

const IMPORTS = [
	'import { Module } from "@nestjs/common";',
	'import { CACHE, CachedUsersService, MemoryCache, RedisCache, Tokens, UsersService } from "./imported";'
];

const MEMORY_CACHE = "{ provide: CACHE, useClass: MemoryCache }";

const REDIS_CACHE = "{ provide: CACHE, useClass: RedisCache }";

function message(token: string, line: number): string {
	return `\`${token}\` is already provided on line ${String(line)}. Nest keeps the last definition of a token and ignores the others: remove one of them.`;
}

/** A class `name` under `@Module`, with one provider per line. */
function moduleClass(name: string, providers: string[]): string[] {
	return [
		"@Module({",
		"\tproviders: [",
		...providers.map((provider) => `\t\t${provider},`),
		"\t]",
		"})",
		`export class ${name} {}`
	];
}

/** A file with `preamble` after the imports, then `CacheModule` with one provider per line. */
function moduleFile(preamble: string[], providers: string[]): string {
	return lines(...IMPORTS, ...preamble, ...moduleClass("CacheModule", providers));
}

describe("no-duplicate-provider-token", () => {
	describe("meta", () => {
		it("errors by default", () => {
			expect.assertions(1);

			expect(noDuplicateProviderTokenRule.defaultSeverity).toBe("error");
		});

		it("is recommended", () => {
			expect.assertions(1);

			expect(noDuplicateProviderTokenRule.meta?.docs?.recommended).toBe(true);
		});

		it("offers neither a fix nor a suggestion", () => {
			expect.assertions(2);

			expect(noDuplicateProviderTokenRule.meta?.fixable).toBeUndefined();
			expect(noDuplicateProviderTokenRule.meta?.hasSuggestions).toBeUndefined();
		});
	});

	describe("when a provider has the token of an earlier provider of the array", () => {
		it("reports the token of the later one, with the line of the earlier one, without fixing it", () => {
			expect.assertions(2);

			const code = moduleFile([], [MEMORY_CACHE, REDIS_CACHE]);
			const result = lint(code);

			expect(result.messages).toMatchObject([
				{ ...duplicateToken, column: 14, endColumn: 19, line: 6, message: message("CACHE", 5) }
			]);
			expect(result.output).toBe(code);
		});

		it.each<[string, string[], string[], string]>([
			["a class listed twice", [], ["UsersService", "UsersService"], "UsersService"],
			[
				"a provider object for a class listed earlier",
				[],
				["UsersService", "{ provide: UsersService, useClass: CachedUsersService }"],
				"UsersService"
			],
			[
				"a class listed after a provider object for it",
				[],
				["{ provide: UsersService, useClass: CachedUsersService }", "UsersService"],
				"UsersService"
			],
			[
				"a factory provider against a value provider",
				[],
				["{ provide: CACHE, useValue: null }", "{ provide: CACHE, useFactory: () => new RedisCache() }"],
				"CACHE"
			],
			[
				"a string written as a literal and through a constant",
				['const CACHE_TOKEN = "cache";'],
				['{ provide: "cache", useClass: MemoryCache }', "{ provide: CACHE_TOKEN, useClass: RedisCache }"],
				"CACHE_TOKEN"
			],
			[
				"one import under two aliases",
				['import { CACHE as SAME_CACHE } from "./imported";'],
				[MEMORY_CACHE, "{ provide: SAME_CACHE, useClass: RedisCache }"],
				"SAME_CACHE"
			],
			[
				"one import by name and through a namespace",
				['import * as imported from "./imported";'],
				[MEMORY_CACHE, "{ provide: imported.CACHE, useClass: RedisCache }"],
				"imported.CACHE"
			],
			[
				"one `Symbol` constant of the file",
				['const LOCAL_CACHE = Symbol("cache");'],
				["{ provide: LOCAL_CACHE, useClass: MemoryCache }", "{ provide: LOCAL_CACHE, useClass: RedisCache }"],
				"LOCAL_CACHE"
			],
			[
				"a local constant named like a global enhancer token",
				['const APP_GUARD = Symbol("guard");'],
				["{ provide: APP_GUARD, useClass: MemoryCache }", "{ provide: APP_GUARD, useClass: RedisCache }"],
				"APP_GUARD"
			],
			[
				"a global enhancer name imported from another module",
				['import { APP_GUARD } from "./tokens";'],
				["{ provide: APP_GUARD, useClass: MemoryCache }", "{ provide: APP_GUARD, useClass: RedisCache }"],
				"APP_GUARD"
			]
		])("reports %s", (_, preamble, providers, token) => {
			expect.assertions(1);

			expect(lint(moduleFile(preamble, providers)).messages).toMatchObject([
				{ ...duplicateToken, message: message(token, IMPORTS.length + preamble.length + 3) }
			]);
		});

		it("reports each later provider against the first one", () => {
			expect.assertions(1);

			const code = moduleFile([], [MEMORY_CACHE, REDIS_CACHE, "{ provide: CACHE, useValue: null }"]);

			expect(lint(code).messages).toMatchObject([
				{ ...duplicateToken, line: 6, message: message("CACHE", 5) },
				{ ...duplicateToken, line: 7, message: message("CACHE", 5) }
			]);
		});

		it("reports the readable providers of an array with a spread", () => {
			expect.assertions(1);

			const code = moduleFile([], [MEMORY_CACHE, "...Tokens.providers", REDIS_CACHE]);

			expect(lint(code).messages).toMatchObject([{ ...duplicateToken, line: 7 }]);
		});

		it("reports the array a static method of the module returns", () => {
			expect.assertions(1);

			const code = lines(
				...IMPORTS,
				"@Module({})",
				"export class CacheModule {",
				"\tstatic forRoot() {",
				`\t\treturn { module: CacheModule, providers: [${MEMORY_CACHE}, ${REDIS_CACHE}] };`,
				"\t}",
				"}"
			);

			expect(lint(code).messages).toMatchObject([{ ...duplicateToken, line: 6, message: message("CACHE", 6) }]);
		});
	});

	describe("when the providers of an array have different tokens", () => {
		it.each<[string, string[], string[]]>([
			[
				"two exports of one module",
				[],
				["{ provide: CACHE, useClass: MemoryCache }", "{ provide: UsersService, useClass: MemoryCache }"]
			],
			[
				"one name imported from two modules",
				['import { CACHE as OTHER_CACHE } from "./other";'],
				[MEMORY_CACHE, "{ provide: OTHER_CACHE, useClass: RedisCache }"]
			],
			[
				"two `Symbol` constants with one description",
				['const READ_CACHE = Symbol("cache");', 'const WRITE_CACHE = Symbol("cache");'],
				["{ provide: READ_CACHE, useClass: MemoryCache }", "{ provide: WRITE_CACHE, useClass: MemoryCache }"]
			],
			[
				"two strings",
				[],
				['{ provide: "read", useClass: MemoryCache }', '{ provide: "write", useClass: MemoryCache }']
			],
			["a class and a string of its name", [], ["UsersService", '{ provide: "UsersService", useValue: null }']]
		])("does not report %s", (_, preamble, providers) => {
			expect.assertions(1);

			expect(lint(moduleFile(preamble, providers)).messages).toStrictEqual([]);
		});
	});

	describe("when the identity of a token is not certain", () => {
		it.each<[string, string[], string[]]>([
			[
				"a member of an object",
				[],
				["{ provide: Tokens.CACHE, useClass: MemoryCache }", "{ provide: Tokens.CACHE, useClass: RedisCache }"]
			],
			[
				"a constant holding a call",
				["const LOCAL_CACHE = Tokens.create();"],
				["{ provide: LOCAL_CACHE, useClass: MemoryCache }", "{ provide: LOCAL_CACHE, useClass: RedisCache }"]
			],
			["a provider after a spread that may hold its token", [], ["...Tokens.providers", REDIS_CACHE]],
			[
				"a provider object with a spread",
				[],
				[MEMORY_CACHE, "{ ...Tokens.options, provide: CACHE, useClass: RedisCache }"]
			]
		])("does not report %s", (_, preamble, providers) => {
			expect.assertions(1);

			expect(lint(moduleFile(preamble, providers)).messages).toStrictEqual([]);
		});
	});

	describe("when several providers are under a global enhancer token of `@nestjs/core`", () => {
		it.each([
			["a named import of `APP_GUARD`", 'import { APP_GUARD } from "@nestjs/core";', "APP_GUARD"],
			["a named import of `APP_PIPE`", 'import { APP_PIPE } from "@nestjs/core";', "APP_PIPE"],
			["a named import of `APP_FILTER`", 'import { APP_FILTER } from "@nestjs/core";', "APP_FILTER"],
			[
				"a named import of `APP_INTERCEPTOR`",
				'import { APP_INTERCEPTOR } from "@nestjs/core";',
				"APP_INTERCEPTOR"
			],
			["an aliased import", 'import { APP_GUARD as GLOBAL_GUARD } from "@nestjs/core";', "GLOBAL_GUARD"],
			["a namespace import", 'import * as core from "@nestjs/core";', "core.APP_GUARD"]
		])("does not report %s", (_, tokenImport, token) => {
			expect.assertions(1);

			const code = moduleFile(
				[tokenImport],
				[`{ provide: ${token}, useClass: MemoryCache }`, `{ provide: ${token}, useClass: RedisCache }`]
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when the same token is not twice in one array of a module", () => {
		it("does not report two modules", () => {
			expect.assertions(1);

			const code = lines(
				...IMPORTS,
				...moduleClass("CacheModule", [MEMORY_CACHE]),
				...moduleClass("RedisModule", [REDIS_CACHE])
			);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("does not report the array of a static method against the array of the decorator", () => {
			expect.assertions(1);

			const code = lines(
				...IMPORTS,
				`@Module({ providers: [${MEMORY_CACHE}] })`,
				"export class CacheModule {",
				"\tstatic forRoot() {",
				`\t\treturn { module: CacheModule, providers: [${REDIS_CACHE}] };`,
				"\t}",
				"}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("does not report a testing module", () => {
			expect.assertions(1);

			const code = lines(
				'import { Test } from "@nestjs/testing";',
				'import { CACHE, MemoryCache, RedisCache } from "./imported";',
				`export const testing = Test.createTestingModule({ providers: [${MEMORY_CACHE}, ${REDIS_CACHE}] });`
			);

			expect(lint(code).messages).toStrictEqual([]);
		});

		it("does not report a class without `@Module` of `@nestjs/common`", () => {
			expect.assertions(1);

			const code = lines(
				'import { Module } from "./decorators";',
				'import { CACHE, MemoryCache, RedisCache } from "./imported";',
				...moduleClass("CacheModule", [MEMORY_CACHE, REDIS_CACHE])
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("with Oxlint", () => {
		it.each([
			["two provider objects with one token", moduleFile([], [MEMORY_CACHE, REDIS_CACHE])],
			[
				"a provider object for a class listed earlier",
				moduleFile([], ["UsersService", "{ provide: UsersService, useClass: CachedUsersService }"])
			],
			[
				"one import under two aliases",
				moduleFile(
					['import { CACHE as SAME_CACHE } from "./imported";'],
					[MEMORY_CACHE, "{ provide: SAME_CACHE, useClass: RedisCache }"]
				)
			]
		])("reports %s, without fixing it", (_, code) => {
			expect.assertions(2);

			const result = lintWithOxlint("no-duplicate-provider-token", code);

			expect(result.status).not.toBe(0);
			expect(result.output).toBe(code);
		});

		it.each([
			["different tokens", moduleFile([], [MEMORY_CACHE, "UsersService"])],
			[
				"several providers under `APP_GUARD`",
				moduleFile(
					['import { APP_GUARD } from "@nestjs/core";'],
					["{ provide: APP_GUARD, useClass: MemoryCache }", "{ provide: APP_GUARD, useClass: RedisCache }"]
				)
			],
			["a provider after a spread", moduleFile([], ["...Tokens.providers", REDIS_CACHE])]
		])("accepts %s", (_, code) => {
			expect.assertions(1);

			expect(lintWithOxlint("no-duplicate-provider-token", code)).toStrictEqual({ output: code, status: 0 });
		});
	});
});
