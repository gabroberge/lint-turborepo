import { lines } from "@gabroberge/oxlint-testing";
import { basename } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { classDeclarations } from "../class/class-declarations";
import { inProject } from "../testing/in-project";
import { declarationReferences } from "./declaration-references";

const PROJECT = {
	"barrel.ts": 'export * from "./service";',
	"consumer.ts": lines(
		'import { Mailer } from "./barrel";',
		'import type { Mailer as MailerType } from "./service";',
		'import * as services from "./service";',
		"export const made = new Mailer();",
		"export let typed: MailerType | undefined;",
		"export const member = services.Mailer;",
		"export const shorthand = { Mailer };"
	),
	"homonym.ts": lines("class Mailer {}", "export const local = new Mailer();"),
	"postman.ts": lines('import { Postman } from "./renamed";', "export const postman = new Postman();"),
	"renamed.ts": 'export { Mailer as Postman } from "./service";',
	"service.ts": lines(
		"export class Mailer {",
		"	static create(): Mailer {",
		"		return new Mailer();",
		"	}",
		"}",
		"export class Unused {}"
	)
};

/**
 * The references to the class `name` of `service.ts` found in the files
 * `searched`, each as its file and the kind of the node that holds it.
 */
function references(name: string, searched: readonly string[] = Object.keys(PROJECT)): string[] {
	return inProject(PROJECT, (program, sourceOf) => {
		const declaration = classDeclarations(ts, sourceOf("service.ts")).find(
			(candidate) => candidate.name?.text === name
		);
		if (declaration?.name === undefined) {
			throw new Error(`references: service.ts declares no class ${name}`);
		}

		const found = declarationReferences(
			ts,
			program.getTypeChecker(),
			searched.map((file) => sourceOf(file)),
			declaration.name
		);

		return found.map(
			(reference) => `${basename(reference.getSourceFile().fileName)}: ${ts.SyntaxKind[reference.parent.kind]}`
		);
	});
}

describe(declarationReferences, { timeout: 60_000 }, () => {
	describe("a class that other files name", () => {
		it("gives each identifier bound to it, in the order of the files, without those of its own declaration", () => {
			expect.assertions(1);

			expect(references("Mailer")).toStrictEqual([
				"consumer.ts: ImportSpecifier",
				"consumer.ts: ImportSpecifier",
				"consumer.ts: NewExpression",
				"consumer.ts: PropertyAccessExpression",
				"consumer.ts: ShorthandPropertyAssignment",
				"renamed.ts: ExportSpecifier"
			]);
		});

		it("looks only in the files it is given", () => {
			expect.assertions(1);

			expect(references("Mailer", ["renamed.ts", "postman.ts", "service.ts"])).toStrictEqual([
				"renamed.ts: ExportSpecifier"
			]);
		});

		it("leaves out another declaration of the same name", () => {
			expect.assertions(1);

			expect(references("Mailer", ["homonym.ts"])).toStrictEqual([]);
		});
	});

	describe("a class that nothing names", () => {
		it("gives nothing, a file that re-exports everything included", () => {
			expect.assertions(1);

			expect(references("Unused")).toStrictEqual([]);
		});
	});
});
