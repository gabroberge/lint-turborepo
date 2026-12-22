import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { lintWithOxlint } from "../../testing/lint-with-oxlint";
import { noRequestScopedLifecycleHooksRule } from "./no-request-scoped-lifecycle-hooks";
import { lint } from "./testing/lint";

const RULE_ID = "nestjs/no-request-scoped-lifecycle-hooks";

const hookNotCalled = { messageId: "hookNotCalled", ruleId: RULE_ID };

const COMMON_IMPORT = 'import { Controller, Injectable, Scope } from "@nestjs/common";';
const REQUEST_SCOPED = "@Injectable({ scope: Scope.REQUEST })";

/** A class `TenantConnection` under `decorator`, with the members `members`. */
function decorated(decorator: string, ...members: string[]): string {
	return lines(
		COMMON_IMPORT,
		"",
		decorator,
		"export class TenantConnection {",
		...members.map((member) => `\t${member}`),
		"}"
	);
}

describe("no-request-scoped-lifecycle-hooks", () => {
	describe("meta", () => {
		it("errors by default", () => {
			expect.assertions(1);

			expect(noRequestScopedLifecycleHooksRule.defaultSeverity).toBe("error");
		});

		it("is recommended", () => {
			expect.assertions(1);

			expect(noRequestScopedLifecycleHooksRule.meta?.docs?.recommended).toBe(true);
		});

		it("offers no fix and no suggestion", () => {
			expect.assertions(2);

			expect(noRequestScopedLifecycleHooksRule.meta?.fixable).toBeUndefined();
			expect(noRequestScopedLifecycleHooksRule.meta?.hasSuggestions).toBeUndefined();
		});
	});

	describe("when a request-scoped class declares a lifecycle hook", () => {
		it("reports the name of the hook, without fixing it", () => {
			expect.assertions(2);

			const code = lines(
				COMMON_IMPORT,
				"",
				REQUEST_SCOPED,
				"export class TenantConnection implements OnModuleInit {",
				"\tasync onModuleInit() {",
				"\t\tawait this.connect();",
				"\t}",
				"}"
			);
			const result = lint(code);

			expect(result.messages).toMatchObject([
				{
					...hookNotCalled,
					column: 8,
					endColumn: 20,
					line: 5,
					message:
						"Nest does not call `onModuleInit` on a request-scoped class. Move this work to the constructor or to a singleton provider."
				}
			]);
			expect(result.output).toBe(code);
		});

		it.each([
			"onModuleInit",
			"onApplicationBootstrap",
			"onModuleDestroy",
			"beforeApplicationShutdown",
			"onApplicationShutdown"
		])("reports %s on an injectable", (hook) => {
			expect.assertions(1);

			expect(lint(decorated(REQUEST_SCOPED, `${hook}() {}`)).messages).toMatchObject([
				{
					...hookNotCalled,
					message: `Nest does not call \`${hook}\` on a request-scoped class. Move this work to the constructor or to a singleton provider.`
				}
			]);
		});

		it.each([
			"onModuleInit",
			"onApplicationBootstrap",
			"onModuleDestroy",
			"beforeApplicationShutdown",
			"onApplicationShutdown"
		])("reports %s on a controller", (hook) => {
			expect.assertions(1);

			const code = decorated('@Controller({ path: "tenants", scope: Scope.REQUEST })', `${hook}() {}`);

			expect(lint(code).messages).toMatchObject([hookNotCalled]);
		});

		it("reports each hook of the class", () => {
			expect.assertions(1);

			const code = decorated(REQUEST_SCOPED, "onModuleInit() {}", "", "connect() {}", "", "onModuleDestroy() {}");

			expect(lint(code).messages).toMatchObject([
				{ ...hookNotCalled, line: 5 },
				{ ...hookNotCalled, line: 9 }
			]);
		});

		it("reports a durable provider", () => {
			expect.assertions(1);

			const code = decorated("@Injectable({ durable: true, scope: Scope.REQUEST })", "onModuleInit() {}");

			expect(lint(code).messages).toMatchObject([hookNotCalled]);
		});
	});

	describe("when the class is not request-scoped", () => {
		it.each([
			["the default scope", "@Injectable()"],
			["an explicit default scope", "@Injectable({ scope: Scope.DEFAULT })"],
			["the transient scope", "@Injectable({ scope: Scope.TRANSIENT })"],
			["a controller in the default scope", '@Controller("tenants")']
		])("does not report a hook in %s", (_, decorator) => {
			expect.assertions(1);

			expect(lint(decorated(decorator, "onModuleInit() {}")).messages).toStrictEqual([]);
		});
	});

	describe("when the scope cannot be read", () => {
		it.each([
			["a variable", "@Injectable({ scope })"],
			["options given through a variable", "@Injectable(options)"],
			["a spread", "@Controller({ ...options })"]
		])("does not report a scope given through %s", (_, decorator) => {
			expect.assertions(1);

			expect(lint(decorated(decorator, "onModuleInit() {}")).messages).toStrictEqual([]);
		});
	});

	describe("when the class has no decorator that declares a scope", () => {
		it.each([
			["a class without decorator", lines("export class TenantConnection {", "\tonModuleInit() {}", "}")],
			[
				"a same-named decorator of another package",
				lines(
					'import { Injectable } from "@angular/core";',
					'import { Scope } from "@nestjs/common";',
					"",
					REQUEST_SCOPED,
					"export class TenantConnection {",
					"\tonModuleInit() {}",
					"}"
				)
			],
			[
				"a Scope of another package",
				lines(
					'import { Injectable } from "@nestjs/common";',
					'import { Scope } from "./scope";',
					"",
					REQUEST_SCOPED,
					"export class TenantConnection {",
					"\tonModuleInit() {}",
					"}"
				)
			]
		])("does not report %s", (_, code) => {
			expect.assertions(1);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("when a request-scoped class declares no hook method", () => {
		it.each([
			["a method of another name", "connect() {}"],
			["a static method named like a hook", "static onModuleInit() {}"],
			["no member", ""]
		])("does not report %s", (_, member) => {
			expect.assertions(1);

			expect(lint(decorated(REQUEST_SCOPED, member)).messages).toStrictEqual([]);
		});

		it("does not report the hook of a nested class in another scope", () => {
			expect.assertions(1);

			const code = decorated(
				REQUEST_SCOPED,
				"connect() {",
				"\t@Injectable()",
				"\tclass Pool {",
				"\t\tonModuleDestroy() {}",
				"\t}",
				"",
				"\treturn Pool;",
				"}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("with Oxlint", () => {
		it.each([
			["an injectable", decorated(REQUEST_SCOPED, "async onModuleInit() {}")],
			["a controller", decorated("@Controller({ scope: Scope.REQUEST })", "onApplicationShutdown() {}")]
		])("reports a hook on %s, without fixing it", (_, code) => {
			expect.assertions(2);

			const result = lintWithOxlint("no-request-scoped-lifecycle-hooks", code);

			expect(result.status).not.toBe(0);
			expect(result.output).toBe(code);
		});

		it.each([
			["the transient scope", decorated("@Injectable({ scope: Scope.TRANSIENT })", "onModuleInit() {}")],
			["the default scope", decorated("@Injectable()", "onModuleDestroy() {}")],
			["a scope given through a variable", decorated("@Injectable({ scope })", "onModuleInit() {}")],
			["a class without decorator", lines("export class TenantConnection {", "\tonModuleInit() {}", "}")]
		])("accepts %s", (_, code) => {
			expect.assertions(1);

			expect(lintWithOxlint("no-request-scoped-lifecycle-hooks", code)).toStrictEqual({
				output: code,
				status: 0
			});
		});
	});
});
