import { lines } from "@gabroberge/oxlint-testing";
import { afterAll, describe, expect, it } from "vitest";

import { lintWithOxlint } from "../../testing/lint-with-oxlint";
import { noRequestScopeInSingletonHostRule } from "./no-request-scope-in-singleton-host";
import { lint } from "./testing/lint";
import { oxlintProjectMessages } from "./testing/oxlint-project-messages";
import { projectLint } from "./testing/project-lint";

const RULE_ID = "nestjs/no-request-scope-in-singleton-host";

/**
 * The file of the fixture project whose content the cases replace. Its
 * saved content has the rule read the project, which is what takes the
 * content of a case back out of it.
 */
const LINTED_FILE = "accepted.ts";

/** Imported names, then providers the file declares itself. `./providers` is a file of the fixture project. */
const PREAMBLE = [
	'import { Controller, Inject, Injectable, Module, Scope } from "@nestjs/common";',
	'import { ModuleRef, REQUEST } from "@nestjs/core";',
	'import { PassportStrategy } from "@nestjs/passport";',
	'import { Cron, Interval, Timeout } from "@nestjs/schedule";',
	'import { Strategy } from "passport-jwt";',
	'import { TenantContext as Tenant, UsersService } from "./providers";',
	"@Injectable({ scope: Scope.REQUEST })",
	"class Session {}",
	"@Injectable()",
	"class SessionStore {",
	"	constructor(private readonly session: Session) {}",
	"}",
	"@Injectable()",
	"class Clock {}",
	"interface Mailer {}",
	"declare function build(): never[];",
	"declare const options: object;"
];

const STRATEGY_SCOPED =
	"A Passport strategy is registered once, so Nest never instantiates a request-scoped one. Remove the scope, and resolve request-scoped providers with `ModuleRef` inside `validate()`.";

const SCHEDULE_SCOPED =
	"Nest does not register the scheduled methods of a request-scoped class, so they never run. Remove the scope, and resolve request-scoped providers with `ModuleRef` inside the method.";

/** A file of the project with the declarations given after the preamble. */
function file(...declarations: string[][]): string {
	return lines(...PREAMBLE, ...declarations.flat());
}

/** The class `ReportsJob` under `decorator`, with a scheduled method and a constructor that takes `parameters`. */
function job(decorator: string, ...parameters: string[]): string[] {
	return [
		decorator,
		"export class ReportsJob {",
		`	constructor(${parameters.join(", ")}) {}`,
		"	@Cron('0 * * * *')",
		"	send() {}",
		"}"
	];
}

function jobInjectsRequest(host: string): string {
	return `\`${host}\` becomes request-scoped because it injects the \`REQUEST\` object, and Nest does not register the scheduled methods of a request-scoped class. Remove this injection: a scheduled method runs outside any request.`;
}

function jobInjectsScoped(host: string, chain: string, dependency: string): string {
	return `\`${host}\` becomes request-scoped because it injects ${chain}, and Nest does not register the scheduled methods of a request-scoped class. Resolve \`${dependency}\` with \`ModuleRef\` inside the method.`;
}

/** The messages for `code` as the content of a file of the fixture project, in source order. */
function reported(code: string): string[] {
	return projectLint(LINTED_FILE, code).messages.map((message) => message.message);
}

/** The messages for `reported.ts` of the fixture project, in source order. */
function reportedHosts(): string[] {
	return [
		STRATEGY_SCOPED,
		strategyInjectsScoped("TenantStrategy", "`TenantContext`", "TenantContext"),
		strategyInjectsRequest("RequestStrategy"),
		SCHEDULE_SCOPED,
		jobInjectsScoped(
			"ReportsJob",
			"`UsersService`, which injects `TenantRepository`, which injects `TenantContext`",
			"UsersService"
		),
		jobInjectsScoped("ReportsJob", "`DurableTenant`", "DurableTenant"),
		jobInjectsRequest("ReportsJob")
	];
}

/** The messages for the saved file `name` of the fixture project, in source order. */
function reportedIn(name: string): string[] {
	return projectLint(name).messages.map((message) => message.message);
}

/** The class `JwtStrategy` under `decorator`, with a constructor that takes `parameters`. */
function strategy(decorator: string, ...parameters: string[]): string[] {
	return [
		decorator,
		"export class JwtStrategy extends PassportStrategy(Strategy) {",
		`	constructor(${parameters.join(", ")}) {`,
		"		super();",
		"	}",
		"}"
	];
}

function strategyInjectsRequest(host: string): string {
	return `\`${host}\` becomes request-scoped because it injects the \`REQUEST\` object, and Nest never instantiates a request-scoped strategy. Remove this injection.`;
}

function strategyInjectsScoped(host: string, chain: string, dependency: string): string {
	return `\`${host}\` becomes request-scoped because it injects ${chain}, and Nest never instantiates a request-scoped strategy. Resolve \`${dependency}\` with \`ModuleRef\` inside \`validate()\`.`;
}

describe("no-request-scope-in-singleton-host", { timeout: 60_000 }, () => {
	describe("meta", () => {
		it("errors by default", () => {
			expect.assertions(1);

			expect(noRequestScopeInSingletonHostRule.defaultSeverity).toBe("error");
		});

		it("is recommended", () => {
			expect.assertions(1);

			expect(noRequestScopeInSingletonHostRule.meta?.docs?.recommended).toBe(true);
		});

		it("offers no fix and no suggestion", () => {
			expect.assertions(2);

			expect(noRequestScopeInSingletonHostRule.meta?.fixable).toBeUndefined();
			expect(noRequestScopeInSingletonHostRule.meta?.hasSuggestions).toBeUndefined();
		});
	});

	describe("a class written for the case", () => {
		// Workspace lifecycle cleanup: the saved file is restored once, when every editing case is done, so the
		// program is not rebuilt between cases. Each case that edits the linted file replaces its whole content.
		// eslint-disable-next-line vitest/no-hooks -- restoring after each case would rebuild the program every time
		afterAll(() => {
			projectLint(LINTED_FILE);
		});

		describe("when a host declares the request scope", () => {
			it("reports a Passport strategy on its name, without fixing it", () => {
				expect.assertions(2);

				const code = file([
					"@Injectable({ scope: Scope.REQUEST })",
					"export class JwtStrategy extends PassportStrategy(Strategy) {}"
				]);
				const result = lint(code);

				expect(result.messages).toMatchObject([
					{
						column: 14,
						endColumn: 25,
						line: PREAMBLE.length + 2,
						message: STRATEGY_SCOPED,
						messageId: "strategyScoped",
						ruleId: RULE_ID
					}
				]);
				expect(result.output).toBe(code);
			});

			it.each(["@Cron('0 * * * *')", "@Interval(1000)", "@Timeout(1000)"])(
				"reports a class with a method under %s",
				(decorator) => {
					expect.assertions(1);

					const code = file([
						"@Injectable({ scope: Scope.REQUEST })",
						"export class ReportsJob {",
						`	${decorator}`,
						"	send() {}",
						"}"
					]);

					expect(lint(code).messages).toMatchObject([
						{ message: SCHEDULE_SCOPED, messageId: "scheduleScoped" }
					]);
				}
			);

			it("reports a durable host", () => {
				expect.assertions(1);

				const code = file(strategy("@Injectable({ durable: true, scope: Scope.REQUEST })"));

				expect(lint(code).messages).toMatchObject([{ messageId: "strategyScoped" }]);
			});

			it("reports a controller with a scheduled method", () => {
				expect.assertions(1);

				const code = file(job('@Controller({ path: "reports", scope: Scope.REQUEST })'));

				expect(lint(code).messages).toMatchObject([{ messageId: "scheduleScoped" }]);
			});

			it("reports a host that also injects ModuleRef, once", () => {
				expect.assertions(1);

				const code = file(
					strategy(
						"@Injectable({ scope: Scope.REQUEST })",
						"private readonly moduleRef: ModuleRef",
						"private readonly session: Session"
					)
				);

				expect(reported(code)).toStrictEqual([STRATEGY_SCOPED]);
			});
		});

		describe("when the class that declares the request scope is no host", () => {
			it.each([
				[
					"a class without base or scheduled method",
					["@Injectable({ scope: Scope.REQUEST })", "export class Users {}"]
				],
				[
					"a class that extends another class",
					["@Injectable({ scope: Scope.REQUEST })", "export class JwtStrategy extends Strategy {}"]
				],
				[
					"a class whose decorated method is not scheduled",
					[
						"@Injectable({ scope: Scope.REQUEST })",
						"export class Users {",
						"	@Inject(Clock)",
						"	find() {}",
						"}"
					]
				]
			])("reports nothing for %s", (_, declaration) => {
				expect.assertions(1);

				expect(lint(file(declaration)).messages).toStrictEqual([]);
			});
		});

		describe("when a host in the default scope injects what is request-scoped", () => {
			it("reports the parameter typed as a request-scoped class, without fixing it", () => {
				expect.assertions(2);

				const code = file(strategy("@Injectable()", "private readonly session: Session"));
				const result = projectLint(LINTED_FILE, code);

				expect(result.messages).toMatchObject([
					{
						column: 14,
						endColumn: 47,
						line: PREAMBLE.length + 3,
						message: strategyInjectsScoped("JwtStrategy", "`Session`", "Session"),
						messageId: "strategyInjectsScoped",
						ruleId: RULE_ID
					}
				]);
				expect(result.output).toBe(code);
			});

			it("reports a class that injects a request-scoped class, at depth two", () => {
				expect.assertions(1);

				const code = file(strategy("@Injectable()", "private readonly store: SessionStore"));

				expect(reported(code)).toStrictEqual([
					strategyInjectsScoped("JwtStrategy", "`SessionStore`, which injects `Session`", "SessionStore")
				]);
			});

			it("names a class of another file by the name it is declared under", () => {
				expect.assertions(1);

				const code = file(strategy("@Injectable()", "private readonly tenant: Tenant"));

				expect(reported(code)).toStrictEqual([
					strategyInjectsScoped("JwtStrategy", "`TenantContext`", "TenantContext")
				]);
			});

			it("follows the classes of other files", () => {
				expect.assertions(1);

				const code = file(strategy("@Injectable()", "private readonly users: UsersService"));

				expect(reported(code)).toStrictEqual([
					strategyInjectsScoped(
						"JwtStrategy",
						"`UsersService`, which injects `TenantRepository`, which injects `TenantContext`",
						"UsersService"
					)
				]);
			});

			it("reads the class @Inject() names", () => {
				expect.assertions(1);

				const code = file(strategy("@Injectable()", "@Inject(Session) private readonly session: unknown"));

				expect(reported(code)).toStrictEqual([strategyInjectsScoped("JwtStrategy", "`Session`", "Session")]);
			});

			it("reports the REQUEST token of @nestjs/core", () => {
				expect.assertions(1);

				const code = file(strategy("@Injectable()", "@Inject(REQUEST) private readonly request: unknown"));

				expect(reported(code)).toStrictEqual([strategyInjectsRequest("JwtStrategy")]);
			});

			it("reports the class for a host that also injects ModuleRef", () => {
				expect.assertions(1);

				const code = file(
					strategy(
						"@Injectable()",
						"private readonly moduleRef: ModuleRef",
						"private readonly session: Session"
					)
				);

				expect(reported(code)).toStrictEqual([strategyInjectsScoped("JwtStrategy", "`Session`", "Session")]);
			});

			it("reports each parameter of a class with scheduled methods", () => {
				expect.assertions(1);

				const code = file(
					job(
						"@Injectable()",
						"private readonly clock: Clock",
						"private readonly session: Session",
						"@Inject(REQUEST) private readonly request: unknown",
						"private readonly store: SessionStore"
					)
				);

				expect(reported(code)).toStrictEqual([
					jobInjectsScoped("ReportsJob", "`Session`", "Session"),
					jobInjectsRequest("ReportsJob"),
					jobInjectsScoped("ReportsJob", "`SessionStore`, which injects `Session`", "SessionStore")
				]);
			});

			it("reports a controller with a scheduled method", () => {
				expect.assertions(1);

				const code = file(job('@Controller("reports")', "private readonly session: Session"));

				expect(reported(code)).toStrictEqual([jobInjectsScoped("ReportsJob", "`Session`", "Session")]);
			});
		});

		describe("when a host reaches scoped providers at call time only", () => {
			it("reports nothing for a host that injects ModuleRef and singletons", () => {
				expect.assertions(1);

				const code = file(
					strategy("@Injectable()", "private readonly moduleRef: ModuleRef", "private readonly clock: Clock")
				);

				expect(reported(code)).toStrictEqual([]);
			});
		});

		describe("when the dependency of a host is not certain", () => {
			it.each([
				["a custom token", '@Inject("session") private readonly session: Session'],
				["a type that is not declared", "private readonly session: Missing"],
				["an interface", "private readonly mailer: Mailer"],
				["a parameter without a type", "session"]
			])("reports nothing for %s", (_, parameter) => {
				expect.assertions(1);

				expect(reported(file(strategy("@Injectable()", parameter)))).toStrictEqual([]);
			});

			it.each([
				["the request-scoped class", "private readonly session: Session", "{ provide: Session, useValue: {} }"],
				[
					"a class on the way",
					"private readonly store: SessionStore",
					"{ provide: SessionStore, useFactory: () => new SessionStore(new Session()) }"
				],
				[
					"the host itself",
					"private readonly session: Session",
					"{ provide: JwtStrategy, useFactory: () => new JwtStrategy(new Session()) }"
				]
			])("reports nothing when a provider object is registered under %s", (_, parameter, provider) => {
				expect.assertions(1);

				const code = file(strategy("@Injectable()", parameter), [
					`@Module({ providers: [${provider}] })`,
					"export class AuthModule {}"
				]);

				expect(reported(code)).toStrictEqual([]);
			});

			it("reports nothing when a module of the project cannot be read in full", () => {
				expect.assertions(1);

				const code = file(strategy("@Injectable()", "private readonly session: Session"), [
					"@Module({ providers: build() })",
					"export class AuthModule {}"
				]);

				expect(reported(code)).toStrictEqual([]);
			});
		});

		describe("when the scope of the host is not the default one", () => {
			it.each([
				["a transient host", "@Injectable({ scope: Scope.TRANSIENT })"],
				["a host whose scope cannot be read", "@Injectable(options)"]
			])("reports nothing for %s", (_, decorator) => {
				expect.assertions(1);

				expect(reported(file(strategy(decorator, "private readonly session: Session")))).toStrictEqual([]);
			});
		});

		describe("when the class that injects a request-scoped class is no host", () => {
			it("reports nothing", () => {
				expect.assertions(1);

				const code = file([
					"@Injectable()",
					"export class Users {",
					"	constructor(private readonly session: Session) {}",
					"}"
				]);

				expect(reported(code)).toStrictEqual([]);
			});
		});
	});

	describe("in the files of the fixture project", () => {
		describe("a file of hosts that are request-scoped", () => {
			it("reports the declared scope on the host and each propagating parameter", () => {
				expect.assertions(1);

				expect(reportedIn("reported.ts")).toStrictEqual(reportedHosts());
			});

			it("reports the same under Oxlint", () => {
				expect.assertions(1);

				expect(oxlintProjectMessages("reported.ts").toSorted()).toStrictEqual(reportedHosts().toSorted());
			});
		});

		describe("a file of hosts whose dependencies are singletons, replaced or uncertain", () => {
			it("reports nothing", () => {
				expect.assertions(1);

				expect(reportedIn("accepted.ts")).toStrictEqual([]);
			});

			it("reports nothing under Oxlint", () => {
				expect.assertions(1);

				expect(oxlintProjectMessages("accepted.ts")).toStrictEqual([]);
			});
		});

		describe("a file whose hosts have no constructor parameter", () => {
			it("reports the one that declares the request scope", () => {
				expect.assertions(1);

				expect(reportedIn("decided.ts")).toStrictEqual([SCHEDULE_SCOPED]);
			});
		});
	});

	describe("outside any TypeScript project", () => {
		const propagating = file(strategy("@Injectable()", "private readonly session: Session"));
		const scoped = file(strategy("@Injectable({ scope: Scope.REQUEST })"));

		it("reports nothing for a host that injects a request-scoped class", () => {
			expect.assertions(1);

			expect(lint(propagating).messages).toStrictEqual([]);
		});

		it("accepts that host under Oxlint", () => {
			expect.assertions(1);

			expect(lintWithOxlint("no-request-scope-in-singleton-host", propagating)).toStrictEqual({
				output: propagating,
				status: 0
			});
		});

		it("reports a host that declares the request scope under Oxlint, without fixing it", () => {
			expect.assertions(2);

			const result = lintWithOxlint("no-request-scope-in-singleton-host", scoped);

			expect(result.status).not.toBe(0);
			expect(result.output).toBe(scoped);
		});
	});
});
