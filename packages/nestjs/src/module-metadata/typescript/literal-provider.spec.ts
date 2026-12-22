import ts from "typescript";
import { describe, expect, it } from "vitest";

import { readerOf } from "../../testing/reader-of";
import { typedCode } from "../../testing/typed-code";
import type { UnknownEntry } from "../model/module-entry";
import { literalProvider } from "./literal-provider";
import type { ReadProviderEntry } from "./sourced-entry";

const source = typedCode(
	'import { forwardRef, Scope } from "@nestjs/common";',
	"class Mailer {}",
	"class SmtpMailer {}",
	"const rest = { useClass: SmtpMailer };",
	"const INJECTED = [Mailer];",
	"declare function getToken(target: unknown): string;",
	'export const useClass = { provide: "mailer", useClass: SmtpMailer };',
	'export const useExisting = { provide: "mailer", useExisting: SmtpMailer };',
	'export const useValue = { provide: "mailer", useValue: 1 };',
	'export const forwardedExisting = { provide: "mailer", useExisting: forwardRef(() => Mailer) };',
	'export const computedExisting = { provide: "mailer", useExisting: getToken(Mailer) };',
	"export const classToken = { provide: Mailer, useClass: SmtpMailer, scope: Scope.TRANSIENT };",
	"export const computedToken = { provide: getToken(Mailer), useClass: SmtpMailer };",
	"declare function mailerClass(): typeof SmtpMailer;",
	'export const computedClass = { provide: "mailer", useClass: mailerClass() };',
	'export const factory = { provide: "mailer", useFactory: (mailer: Mailer) => mailer, inject: [Mailer, { token: "options", optional: true }] };',
	'export const factoryWithoutInject = { provide: "mailer", useFactory: () => 1 };',
	'export const factoryWithHeldInject = { provide: "mailer", useFactory: () => 1, inject: INJECTED };',
	"export const withoutProvide = { useClass: SmtpMailer };",
	'export const withoutUse = { provide: "mailer" };',
	'export const twoUses = { provide: "mailer", useClass: SmtpMailer, useValue: 1 };',
	'export const withSpread = { provide: "mailer", ...rest };'
);
const reader = readerOf(source);

const MAILER = { kind: "string", value: "mailer" };

/** The provider the object literal that initializes `name` is. */
function provider(name: string): ReadProviderEntry | UnknownEntry {
	const object = source.initializerOf(name);
	if (!ts.isObjectLiteralExpression(object)) {
		throw new Error(`${name} is not initialized with an object literal`);
	}

	return literalProvider(reader, object);
}

describe(literalProvider, () => {
	describe("when the object substitutes its token", () => {
		it("reads the token and useValue", () => {
			expect.assertions(1);

			expect(provider("useValue")).toStrictEqual({
				alias: null,
				implementation: null,
				kind: "provider",
				scope: null,
				token: MAILER,
				use: "useValue"
			});
		});

		it("reads the token, useExisting and the token it names", () => {
			expect.assertions(1);

			expect(provider("useExisting")).toMatchObject({
				alias: { kind: "declaration", name: "SmtpMailer" },
				implementation: null,
				kind: "provider",
				token: MAILER,
				use: "useExisting"
			});
		});

		it("reads the token useExisting names behind forwardRef", () => {
			expect.assertions(1);

			expect(provider("forwardedExisting")).toMatchObject({ alias: { kind: "declaration", name: "Mailer" } });
		});

		it("leaves unknown the token of a useExisting that has no identity", () => {
			expect.assertions(1);

			expect(provider("computedExisting")).toMatchObject({ alias: { kind: "unknown" }, use: "useExisting" });
		});

		it("reads the token, useClass and the class it names", () => {
			expect.assertions(1);

			expect(provider("useClass")).toMatchObject({
				implementation: { kind: "declaration", name: "SmtpMailer" },
				kind: "provider",
				scope: null,
				token: MAILER,
				use: "useClass"
			});
		});

		it("leaves unknown the class of a useClass that is not a name", () => {
			expect.assertions(1);

			expect(provider("computedClass")).toMatchObject({ implementation: { kind: "unknown" }, use: "useClass" });
		});

		it("reads a class token and the scope the object sets", () => {
			expect.assertions(1);

			expect(provider("classToken")).toMatchObject({
				scope: "transient",
				token: { kind: "declaration", name: "Mailer" },
				use: "useClass"
			});
		});

		it("keeps a provider whose token cannot be identified", () => {
			expect.assertions(1);

			expect(provider("computedToken")).toMatchObject({ kind: "provider", token: { kind: "unknown" } });
		});
	});

	describe("when the object is a factory provider", () => {
		it("reads the tokens of inject in order", () => {
			expect.assertions(1);

			expect(provider("factory")).toMatchObject({
				inject: {
					entries: [
						{ token: { kind: "declaration", name: "Mailer" } },
						{ token: { kind: "string", value: "options" } }
					],
					resolved: true
				},
				use: "useFactory"
			});
		});

		it("reads a factory without inject as an empty resolved list", () => {
			expect.assertions(1);

			expect(provider("factoryWithoutInject")).toMatchObject({ inject: { entries: [], resolved: true } });
		});

		it("reads an inject array held by a constant", () => {
			expect.assertions(1);

			expect(provider("factoryWithHeldInject")).toMatchObject({
				inject: { entries: [{ token: { kind: "declaration", name: "Mailer" } }], resolved: true }
			});
		});
	});

	describe("when the object cannot be read as a provider", () => {
		it.each(["withoutProvide", "withoutUse", "twoUses", "withSpread"])("returns unknown for %s", (name) => {
			expect.assertions(1);

			expect(provider(name)).toStrictEqual({ kind: "unknown" });
		});
	});
});
