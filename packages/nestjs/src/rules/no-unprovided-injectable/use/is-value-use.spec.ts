import { declarationReferences } from "@gabroberge/typescript-ast";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typedCode } from "../../../testing/typed-code";
import { isValueUse } from "./is-value-use";

const source = typedCode(
	"class Mailer {}",
	"class Box<Content> { content?: Content }",
	"export const instantiated = Box<string>;",
	"declare function register(...values: unknown[]): ClassDecorator;",
	"declare function Mixin(base: unknown): new () => object;",
	"export const made = new Mailer();",
	"export const listed = [Mailer];",
	"export const property = { useClass: Mailer };",
	"export const shorthand = { Mailer };",
	"export const alias = Mailer;",
	"export class Child extends Mailer {}",
	"export class Mixed extends Mixin(Mailer) {}",
	"@register(Mailer) export class Decorated {}",
	"export { Mailer as Postman };",
	"export let annotated: Mailer | undefined;",
	"export let generic: Promise<Mailer> | undefined;",
	"export let queried: typeof Mailer | undefined;",
	"export const cast = made as Mailer;",
	"export abstract class Shaped implements Mailer {}",
	"export abstract class Typed extends Array<Mailer> {}",
	"export interface Extended extends Mailer {}",
	"export { Mailer };",
	"export type { Mailer as MailerType };"
);

/** Whether the reference to the class `name` written on the line `line` of the source is a value use. */
function valueUse(line: string, name = "Mailer"): boolean {
	const declaration = source.declarationOf(name);
	if (!ts.isClassDeclaration(declaration) || declaration.name === undefined) {
		throw new Error(`${name} is not a named class`);
	}

	const sourceFile = declaration.getSourceFile();
	const start = sourceFile.text.indexOf(line);
	const reference = declarationReferences(ts, source.checker, [sourceFile], declaration.name).find(
		(candidate) => start <= candidate.pos && candidate.end <= start + line.length
	);
	if (start === -1 || reference === undefined) {
		throw new Error(`no reference to ${name} on: ${line}`);
	}

	return isValueUse(ts, reference);
}

describe(isValueUse, { timeout: 60_000 }, () => {
	describe("a reference that hands the class to some code", () => {
		it.each([
			"export const made = new Mailer();",
			"export const listed = [Mailer];",
			"export const property = { useClass: Mailer };",
			"export const shorthand = { Mailer };",
			"export const alias = Mailer;",
			"export class Child extends Mailer {}",
			"export class Mixed extends Mixin(Mailer) {}",
			"@register(Mailer) export class Decorated {}",
			"export { Mailer as Postman };"
		])("is a value use in: %s", (line) => {
			expect.assertions(1);

			expect(valueUse(line)).toBe(true);
		});

		it("is a value use where a generic class is written with type arguments as an expression", () => {
			expect.assertions(1);

			expect(valueUse("export const instantiated = Box<string>;", "Box")).toBe(true);
		});
	});

	describe("a reference that names the type alone", () => {
		it.each([
			"export let annotated: Mailer | undefined;",
			"export let generic: Promise<Mailer> | undefined;",
			"export let queried: typeof Mailer | undefined;",
			"export const cast = made as Mailer;",
			"export abstract class Shaped implements Mailer {}",
			"export abstract class Typed extends Array<Mailer> {}",
			"export interface Extended extends Mailer {}",
			"export { Mailer };",
			"export type { Mailer as MailerType };"
		])("is no value use in: %s", (line) => {
			expect.assertions(1);

			expect(valueUse(line)).toBe(false);
		});
	});
});
