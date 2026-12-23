import ts from "typescript";
import { describe, expect, it } from "vitest";

import { inProject } from "../testing/in-project";
import { declaredFunction } from "./declared-function";

const FILES = {
	"ambient.d.ts": "export declare function ambient(): void;",
	"barrel.ts": 'export { configure as renamed } from "./setup";',
	"main.ts": [
		'import { ambient } from "./ambient";',
		'import { renamed } from "./barrel";',
		'import { arrow, built, configure, overloaded, reassignable, Setup, wrapped } from "./setup";',
		"function local(): void {}",
		"export const probes = [ambient, renamed, arrow, built, configure, overloaded, reassignable, Setup, wrapped, local];"
	].join("\n"),
	"setup.ts": [
		"export function configure(): void {}",
		"export const arrow = (): number => 1;",
		"export const wrapped = (function (): number { return 2; }) as () => number;",
		"export const built = [arrow][0];",
		"export let reassignable = (): number => 3;",
		"export function overloaded(): void;",
		"export function overloaded(name?: string): void {}",
		"export class Setup {}"
	].join("\n")
};

/** The first line of the function the probe `name` of `main.ts` refers to. */
function functionOf(name: string): string | null {
	return inProject(FILES, (program, sourceOf) => {
		// The checker binds the files, which is what gives each node its parent.
		const checker = program.getTypeChecker();
		const probes: ts.Identifier[] = [];
		const visit = (node: ts.Node): void => {
			if (ts.isIdentifier(node) && node.text === name && ts.isArrayLiteralExpression(node.parent)) {
				probes.push(node);
			}

			ts.forEachChild(node, visit);
		};

		visit(sourceOf("main.ts"));

		const [probe] = probes;
		if (probe === undefined) {
			throw new Error(`functionOf: ${name} is not a probe`);
		}

		const declaration = declaredFunction(ts, checker, probe);

		return declaration?.getText().split("\n")[0] ?? null;
	});
}

describe(declaredFunction, () => {
	describe("when the name refers to a function with a body", () => {
		it.each([
			["a function declaration of the file", "local", "function local(): void {}"],
			["an imported function declaration", "configure", "export function configure(): void {}"],
			["a function reached through a renaming re-export", "renamed", "export function configure(): void {}"],
			["an arrow function a const holds", "arrow", "(): number => 1"],
			["a function expression under a type assertion", "wrapped", "function (): number { return 2; }"]
		])("gives %s", (_, name, expected) => {
			expect.assertions(1);

			expect(functionOf(name)).toBe(expected);
		});
	});

	describe("when the name refers to anything else", () => {
		it.each([
			["a function of a declaration file", "ambient"],
			["a const that holds another value", "built"],
			["a let that holds a function", "reassignable"],
			["an overloaded function", "overloaded"],
			["a class", "Setup"]
		])("gives null for %s", (_, name) => {
			expect.assertions(1);

			expect(functionOf(name)).toBeNull();
		});
	});
});
