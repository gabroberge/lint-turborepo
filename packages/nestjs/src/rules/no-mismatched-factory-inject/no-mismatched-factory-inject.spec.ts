import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { lintWithOxlint } from "../../testing/lint-with-oxlint";
import { noMismatchedFactoryInjectRule } from "./no-mismatched-factory-inject";
import { lint } from "./testing/lint";

const RULE_ID = "nestjs/no-mismatched-factory-inject";

const missingToken = { messageId: "missingToken", ruleId: RULE_ID };

const unusedToken = { messageId: "unusedToken", ruleId: RULE_ID };

const IMPORTS = [
	'import { Logger, Module } from "@nestjs/common";',
	'import type { FactoryProvider, Provider } from "@nestjs/common";',
	'import { ConfigService } from "@nestjs/config";',
	'import { createMailer, Mailer, MAILER, QUEUE_NAMES, getQueueToken } from "./imported";'
];

const MISSING_LOGGER =
	"{ provide: MAILER, useFactory: (config: ConfigService, logger: Logger) => new Mailer(config, logger), inject: [ConfigService] }";

const UNUSED_LOGGER =
	"{ provide: MAILER, useFactory: (config: ConfigService) => new Mailer(config), inject: [ConfigService, Logger] }";

/** A provider object for `MAILER` whose factory takes `parameters`, with the properties `rest` after it. */
function factoryProvider(parameters: string, ...rest: string[]): string {
	return ["{ provide: MAILER", `useFactory: (${parameters}) => new Mailer()`, ...rest].join(", ").concat(" }");
}

function missingMessage(parameter: string, index: number): string {
	return `${parameter} has no token in \`inject\`, so the factory receives \`undefined\`. Add its token at index ${String(index)}.`;
}

/** A file with `MailerModule` under `@Module`, with one provider per line. */
function moduleFile(...providers: string[]): string {
	return lines(
		...IMPORTS,
		"@Module({",
		"\tproviders: [",
		...providers.map((provider) => `\t\t${provider},`),
		"\t]",
		"})",
		"export class MailerModule {}"
	);
}

function unusedMessage(token: string, index: number): string {
	return `\`${token}\`, at index ${String(index)} of \`inject\`, is resolved for this factory, which has no parameter to receive it. Remove it from \`inject\`.`;
}

describe("no-mismatched-factory-inject", () => {
	describe("meta", () => {
		it("errors by default", () => {
			expect.assertions(1);

			expect(noMismatchedFactoryInjectRule.defaultSeverity).toBe("error");
		});

		it("is recommended", () => {
			expect.assertions(1);

			expect(noMismatchedFactoryInjectRule.meta?.docs?.recommended).toBe(true);
		});

		it("offers neither a fix nor a suggestion", () => {
			expect.assertions(2);

			expect(noMismatchedFactoryInjectRule.meta?.fixable).toBeUndefined();
			expect(noMismatchedFactoryInjectRule.meta?.hasSuggestions).toBeUndefined();
		});
	});

	describe("when a factory has a parameter without a token", () => {
		it("reports the parameter with its index, without fixing it", () => {
			expect.assertions(2);

			const code = moduleFile(MISSING_LOGGER);
			const result = lint(code);

			expect(result.messages).toMatchObject([
				{ ...missingToken, column: 58, line: 7, message: missingMessage("`logger`", 1) }
			]);
			expect(result.output).toBe(code);
		});

		it("reports every parameter of a factory without inject", () => {
			expect.assertions(1);

			const code = moduleFile(factoryProvider("config: ConfigService, logger: Logger"));

			expect(lint(code).messages).toMatchObject([
				{ ...missingToken, message: missingMessage("`config`", 0) },
				{ ...missingToken, message: missingMessage("`logger`", 1) }
			]);
		});

		it("reports a parameter of an empty inject", () => {
			expect.assertions(1);

			const code = moduleFile(factoryProvider("config: ConfigService", "inject: []"));

			expect(lint(code).messages).toMatchObject([{ ...missingToken, message: missingMessage("`config`", 0) }]);
		});

		it("reports a destructured parameter without naming it", () => {
			expect.assertions(1);

			const code = moduleFile(
				factoryProvider("config: ConfigService, { level }: Options", "inject: [ConfigService]")
			);

			expect(lint(code).messages).toMatchObject([
				{ ...missingToken, message: missingMessage("This parameter", 1) }
			]);
		});

		it("reports the parameter of a function expression", () => {
			expect.assertions(1);

			const code = moduleFile(
				"{ provide: MAILER, useFactory: function (config: ConfigService) { return config; } }"
			);

			expect(lint(code).messages).toMatchObject([{ ...missingToken, message: missingMessage("`config`", 0) }]);
		});

		it("reports the parameter after an optional token", () => {
			expect.assertions(1);

			const code = moduleFile(
				factoryProvider("logger: Logger, config: ConfigService", "inject: [{ token: Logger, optional: true }]")
			);

			expect(lint(code).messages).toMatchObject([{ ...missingToken, message: missingMessage("`config`", 1) }]);
		});
	});

	describe("when a factory has a token without a parameter", () => {
		it("reports the token with its index, without fixing it", () => {
			expect.assertions(2);

			const code = moduleFile(UNUSED_LOGGER);
			const result = lint(code);

			expect(result.messages).toMatchObject([
				{ ...unusedToken, column: 105, endColumn: 111, line: 7, message: unusedMessage("Logger", 1) }
			]);
			expect(result.output).toBe(code);
		});

		it("reports every token of a factory without parameters", () => {
			expect.assertions(1);

			const code = moduleFile(factoryProvider("", "inject: [ConfigService, Logger]"));

			expect(lint(code).messages).toMatchObject([
				{ ...unusedToken, message: unusedMessage("ConfigService", 0) },
				{ ...unusedToken, message: unusedMessage("Logger", 1) }
			]);
		});

		it("reports an optional token as one position", () => {
			expect.assertions(1);

			const code = moduleFile(
				factoryProvider("config: ConfigService", "inject: [ConfigService, { token: Logger, optional: true }]")
			);

			expect(lint(code).messages).toMatchObject([
				{ ...unusedToken, message: unusedMessage("{ token: Logger, optional: true }", 1) }
			]);
		});
	});

	describe("when the parameters and the tokens of a factory match", () => {
		it.each([
			["a factory without parameters and without inject", factoryProvider("")],
			["one token for each parameter", factoryProvider("config: ConfigService", "inject: [ConfigService]")],
			[
				"an optional token for a parameter",
				factoryProvider(
					"config: ConfigService, logger?: Logger",
					"inject: [ConfigService, { token: Logger, optional: true }]"
				)
			],
			[
				"a parameter with a default value and no token",
				factoryProvider("config: ConfigService, retries = 3", "inject: [ConfigService]")
			]
		])("does not report %s", (_, provider) => {
			expect.assertions(1);

			expect(lint(moduleFile(provider)).messages).toStrictEqual([]);
		});
	});

	describe("when the parameters or the tokens of a factory cannot be counted", () => {
		it.each([
			[
				"a rest parameter with a computed inject",
				"{ provide: MAILER, useFactory: (...queues: Queue[]) => queues, inject: QUEUE_NAMES.map(getQueueToken) }"
			],
			["a rest parameter with more tokens", factoryProvider("...loggers: Logger[]", "inject: [Logger, Logger]")],
			[
				"a rest parameter after a parameter without a token",
				factoryProvider("config: ConfigService, ...rest: Logger[]")
			],
			[
				"a computed inject",
				factoryProvider("config: ConfigService, logger: Logger", "inject: QUEUE_NAMES.map(getQueueToken)")
			],
			[
				"an inject with a spread",
				factoryProvider("config: ConfigService", "inject: [ConfigService, ...QUEUE_NAMES]")
			],
			["a computed inject key", factoryProvider("config: ConfigService", '["inject"]: [ConfigService, Logger]')],
			[
				"a factory defined elsewhere",
				"{ provide: MAILER, useFactory: createMailer, inject: [ConfigService, Logger] }"
			],
			["a provider object with a spread", factoryProvider("config: ConfigService", "...createMailer()")]
		])("does not report %s", (_, provider) => {
			expect.assertions(1);

			expect(lint(moduleFile(provider)).messages).toStrictEqual([]);
		});
	});

	describe("when the provider is in the array a static method of the module returns", () => {
		it("reports its factory", () => {
			expect.assertions(1);

			const code = lines(
				...IMPORTS,
				"@Module({})",
				"export class MailerModule {",
				"\tstatic forRoot() {",
				`\t\treturn { module: MailerModule, providers: [${UNUSED_LOGGER}] };`,
				"\t}",
				"}"
			);

			expect(lint(code).messages).toMatchObject([
				{ ...unusedToken, line: 8, message: unusedMessage("Logger", 1) }
			]);
		});
	});

	describe("when the provider is outside a module", () => {
		it.each([
			["Provider", `export const mailerProvider: Provider = ${MISSING_LOGGER};`],
			["FactoryProvider", `export const mailerProvider: FactoryProvider<Mailer> = ${MISSING_LOGGER};`],
			["an array of Provider", `export const mailerProviders: Provider[] = [Logger, ${MISSING_LOGGER}];`]
		])("reports the factory of a variable annotated %s", (_, declaration) => {
			expect.assertions(1);

			const code = lines(...IMPORTS, declaration);

			expect(lint(code).messages).toMatchObject([{ ...missingToken, message: missingMessage("`logger`", 1) }]);
		});

		it("reports the factory of a variable annotated with a local Provider type", () => {
			expect.assertions(1);

			const code = lines(
				'import { MAILER, Mailer } from "./imported";',
				"interface Provider { provide: symbol; useFactory: (...dependencies: unknown[]) => unknown; inject?: unknown[] }",
				"export const mailerProvider: Provider = { provide: MAILER, useFactory: (config: unknown) => new Mailer(config) };"
			);

			expect(lint(code).messages).toMatchObject([{ ...missingToken, message: missingMessage("`config`", 0) }]);
		});

		it.each([
			[
				"an object of a local Provider type without provide",
				"export const payment: Provider = { useFactory: (config: ConfigService) => config, name: MAILER };"
			],
			[
				"an object of a local Provider type without useFactory",
				"export const payment: Provider = { provide: MAILER, create: (config: ConfigService) => config };"
			],
			["a variable without an annotation", `export const mailerProvider = ${MISSING_LOGGER};`],
			["a variable of another type", `export const mailerProvider: MailerOptions = ${MISSING_LOGGER};`],
			["a testing module", `export const testing = Test.createTestingModule({ providers: [${MISSING_LOGGER}] });`]
		])("does not report %s", (_, declaration) => {
			expect.assertions(1);

			expect(lint(lines(...IMPORTS, declaration)).messages).toStrictEqual([]);
		});

		it("does not report a class without `@Module` of `@nestjs/common`", () => {
			expect.assertions(1);

			const code = lines(
				'import { Module } from "./decorators";',
				'import { MAILER, Mailer } from "./imported";',
				`@Module({ providers: [${UNUSED_LOGGER}] })`,
				"export class MailerModule {}"
			);

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("with Oxlint", () => {
		it.each([
			["a parameter without a token", moduleFile(MISSING_LOGGER)],
			["a token without a parameter", moduleFile(UNUSED_LOGGER)],
			[
				"a factory of a variable annotated Provider",
				lines(...IMPORTS, `export const mailerProvider: Provider = ${MISSING_LOGGER};`)
			]
		])("reports %s, without fixing it", (_, code) => {
			expect.assertions(2);

			const result = lintWithOxlint("no-mismatched-factory-inject", code);

			expect(result.status).not.toBe(0);
			expect(result.output).toBe(code);
		});

		it.each([
			[
				"one token for each parameter",
				moduleFile(factoryProvider("config: ConfigService", "inject: [ConfigService]"))
			],
			[
				"a rest parameter with a computed inject",
				moduleFile(
					"{ provide: MAILER, useFactory: (...queues: Queue[]) => queues, inject: QUEUE_NAMES.map(getQueueToken) }"
				)
			],
			[
				"a parameter with a default value and no token",
				moduleFile(factoryProvider("config: ConfigService, retries = 3", "inject: [ConfigService]"))
			]
		])("accepts %s", (_, code) => {
			expect.assertions(1);

			expect(lintWithOxlint("no-mismatched-factory-inject", code)).toStrictEqual({ output: code, status: 0 });
		});
	});
});
