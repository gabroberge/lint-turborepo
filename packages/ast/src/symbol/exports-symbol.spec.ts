import { lines } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { classDeclarations } from "../class/class-declarations";
import { inProject } from "../testing/in-project";
import { exportsSymbol } from "./exports-symbol";

const PROJECT = {
	"index.ts": lines('export * from "./mailer";', 'export { Queue as Jobs } from "./queue";'),
	"mailer.ts": lines("export class Mailer {}", "class Hidden {}", "export const hidden = new Hidden();"),
	"queue.ts": lines("export class Queue {}", "export class Worker {}"),
	"script.ts": "class Loose {}"
};

/** Whether the file `module` exports the class `name` that the file `declaring` declares. */
function exported(module: string, declaring: string, name: string): boolean {
	return inProject(PROJECT, (program, sourceOf) => {
		const checker = program.getTypeChecker();
		const declaration = classDeclarations(ts, sourceOf(declaring)).find(
			(candidate) => candidate.name?.text === name
		);
		if (declaration?.name === undefined) {
			throw new Error(`exported: ${declaring} declares no class ${name}`);
		}

		const symbol = checker.getSymbolAtLocation(declaration.name);
		if (symbol === undefined) {
			throw new Error(`exported: ${name} has no symbol`);
		}

		return exportsSymbol(ts, checker, sourceOf(module), symbol);
	});
}

describe(exportsSymbol, { timeout: 60_000 }, () => {
	describe("a module that declares the class", () => {
		it("exports a class declared with export", () => {
			expect.assertions(1);

			expect(exported("mailer.ts", "mailer.ts", "Mailer")).toBe(true);
		});

		it("does not export a class declared without it", () => {
			expect.assertions(1);

			expect(exported("mailer.ts", "mailer.ts", "Hidden")).toBe(false);
		});
	});

	describe("a module that re-exports other files", () => {
		it("exports a class that export * brings", () => {
			expect.assertions(1);

			expect(exported("index.ts", "mailer.ts", "Mailer")).toBe(true);
		});

		it("exports a class it re-exports under another name", () => {
			expect.assertions(1);

			expect(exported("index.ts", "queue.ts", "Queue")).toBe(true);
		});

		it("does not export a class of a re-exported file that it does not name", () => {
			expect.assertions(1);

			expect(exported("index.ts", "queue.ts", "Worker")).toBe(false);
		});
	});

	describe("a file that is not a module", () => {
		it("exports nothing", () => {
			expect.assertions(1);

			expect(exported("script.ts", "script.ts", "Loose")).toBe(false);
		});
	});
});
