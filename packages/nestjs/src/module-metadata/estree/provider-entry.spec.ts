import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import type { ModuleEntry } from "../model/module-entry";
import type { TokenIdentity } from "../model/token-identity";
import { plainEntry } from "../testing/plain-entry";
import { readProbes } from "../testing/read-probes";
import type { LocatedProviderEntry, LocatedUnknownEntry } from "./located-entry";
import { providerEntry } from "./provider-entry";

const IMPORTS = [
	'import { ConfigService } from "@nestjs/config";',
	'import { Logger } from "@nestjs/common";',
	'import { MAILER } from "./mailer.constants";'
];

const MAILER: TokenIdentity = { kind: "import", name: "MAILER", source: "./mailer.constants" };
const CONFIG_SERVICE: TokenIdentity = { kind: "import", name: "ConfigService", source: "@nestjs/config" };
const LOGGER: TokenIdentity = { kind: "import", name: "Logger", source: "@nestjs/common" };

/** The entry of a provider object, reduced to the model. */
function entry(object: string): ModuleEntry | undefined {
	return provider(object, plainEntry);
}

/** What `read` gives for the entry of the provider object assigned to `probe` in `code`. */
function provider<T>(
	object: string,
	read: (entry: LocatedProviderEntry | LocatedUnknownEntry, text: (node: ESTree.Node) => string) => T
): T | undefined {
	const [found] = readProbes([...IMPORTS, `probe = ${object};`], (sourceCode, expression) => {
		if (expression.type !== "ObjectExpression") {
			throw new Error("providerEntry reads an object literal");
		}

		return read(providerEntry(sourceCode, expression), (node) => sourceCode.getText(node));
	});

	return found;
}

describe(providerEntry, () => {
	describe("when the object substitutes its token", () => {
		it.each([
			["useClass", "{ provide: MAILER, useClass: SmtpMailer }"],
			["useExisting", "{ provide: MAILER, useExisting: SmtpMailer }"],
			["useValue", "{ provide: MAILER, useValue: mailer }"]
		] as const)("reads the token and %s", (use, object) => {
			expect.assertions(1);

			expect(entry(object)).toStrictEqual({ kind: "provider", token: MAILER, use });
		});

		it("reads a string token", () => {
			expect.assertions(1);

			expect(entry('{ provide: "MAILER", useClass: SmtpMailer }')).toStrictEqual({
				kind: "provider",
				token: { kind: "string", value: "MAILER" },
				use: "useClass"
			});
		});

		it("keeps a provider whose token cannot be identified", () => {
			expect.assertions(1);

			expect(entry("{ provide: getToken(Mailer), useClass: SmtpMailer }")).toStrictEqual({
				kind: "provider",
				token: { kind: "unknown" },
				use: "useClass"
			});
		});

		it("gives the object and the value of provide", () => {
			expect.assertions(1);

			const nodes = provider("{ provide: MAILER, useClass: SmtpMailer }", (located, text) => {
				if (located.kind === "unknown") {
					return null;
				}

				return { node: text(located.node), provide: text(located.provide) };
			});

			expect(nodes).toStrictEqual({ node: "{ provide: MAILER, useClass: SmtpMailer }", provide: "MAILER" });
		});
	});

	describe("when the object is a factory provider", () => {
		it("reads the tokens of inject in order", () => {
			expect.assertions(1);

			const found = entry(
				"{ provide: MAILER, useFactory: (config, logger) => create(config, logger), inject: [ConfigService, { token: Logger, optional: true }] }"
			);

			expect(found).toStrictEqual({
				inject: { entries: [{ token: CONFIG_SERVICE }, { token: LOGGER }], resolved: true },
				kind: "provider",
				token: MAILER,
				use: "useFactory"
			});
		});

		it("reads a factory without inject as an empty resolved list", () => {
			expect.assertions(1);

			expect(entry("{ provide: MAILER, useFactory: () => create() }")).toStrictEqual({
				inject: { entries: [], resolved: true },
				kind: "provider",
				token: MAILER,
				use: "useFactory"
			});
		});

		it.each([
			["a computed inject", "inject: tokens.map(getToken)", []],
			["a spread in inject", "inject: [ConfigService, ...tokens]", [{ token: CONFIG_SERVICE }]]
		])("leaves the list unresolved for %s", (_, inject, entries) => {
			expect.assertions(1);

			expect(entry(`{ provide: MAILER, useFactory: (...args) => create(args), ${inject} }`)).toStrictEqual({
				inject: { entries, resolved: false },
				kind: "provider",
				token: MAILER,
				use: "useFactory"
			});
		});

		it("gives the factory written in place and the node of each inject element", () => {
			expect.assertions(1);

			const nodes = provider(
				"{ provide: MAILER, useFactory: (config) => create(config), inject: [ConfigService] }",
				(located, text) => {
					if (located.kind !== "provider" || located.use !== "useFactory" || located.factory === null) {
						return null;
					}

					return {
						inject: located.inject.entries.map((injected) => text(injected.node)),
						parameters: located.factory.params.map((parameter) => text(parameter))
					};
				}
			);

			expect(nodes).toStrictEqual({ inject: ["ConfigService"], parameters: ["config"] });
		});

		it("gives no factory for one defined elsewhere", () => {
			expect.assertions(1);

			const factory = provider("{ provide: MAILER, useFactory: createMailer }", (located) => {
				if (located.kind !== "provider" || located.use !== "useFactory") {
					return undefined;
				}

				return located.factory;
			});

			expect(factory).toBeNull();
		});
	});

	describe("when the object cannot be read", () => {
		it.each([
			["a computed key", "{ provide: MAILER, [strategy]: SmtpMailer }"],
			["a computed inject key", '{ provide: MAILER, useFactory: () => create(), ["inject"]: [ConfigService] }'],
			["a spread", "{ ...mailerProvider, provide: MAILER, useClass: SmtpMailer }"],
			["a method", "{ provide: MAILER, useFactory() { return create(); } }"],
			["no provide", "{ useClass: SmtpMailer }"],
			["none of the four strategies", "{ provide: MAILER }"],
			["two strategies", "{ provide: MAILER, useClass: SmtpMailer, useValue: mailer }"],
			["no property", "{}"]
		])("is unknown for an object with %s", (_, object) => {
			expect.assertions(1);

			expect(entry(object)).toStrictEqual({ kind: "unknown" });
		});
	});
});
