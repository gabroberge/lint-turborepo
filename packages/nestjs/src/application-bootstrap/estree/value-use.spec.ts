import { lines, unsetRootParent, visitCode } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { callsNamed } from "../testing/calls-named";
import type { ValueUse } from "./value-use";
import { valueUse } from "./value-use";

/** A use as text: its kind, with the method, the argument index or the type of the target it carries. */
function describedUse(use: ValueUse): string {
	if (use.kind === "method") {
		return `method ${use.method}`;
	}

	if (use.kind === "argument") {
		return `argument ${use.index}`;
	}

	if (use.kind === "stored") {
		return `stored in ${use.target.type}`;
	}

	if (use.kind === "constructed") {
		return `constructed by ${use.callee.type}`;
	}

	return use.kind;
}

/** What `code` does with the value of each `value()` it calls. */
function uses(...code: string[]): string[] {
	return visitCode<string>(lines(...code), "main.ts", (_, collect) => ({
		Program(node) {
			for (const call of callsNamed(node, "value")) {
				collect(describedUse(valueUse(call)));
			}
		}
	}));
}

describe(valueUse, () => {
	describe("when a method is called on the value", () => {
		it.each([
			["directly", "value().listen(3000);"],
			["once awaited", "(await value()).listen(3000);"],
			["through a type assertion", "(value() as App).listen(3000);"],
			["through a non-null assertion", "value()!.listen(3000);"]
		])("gives the method, %s", (_, statement) => {
			expect.assertions(1);

			expect(uses(statement)).toStrictEqual(["method listen"]);
		});
	});

	describe("when the value is an argument", () => {
		it("gives its index in a call", () => {
			expect.assertions(1);

			expect(uses("setup(value());", "setup(options, await value());")).toStrictEqual([
				"argument 0",
				"argument 1"
			]);
		});

		it("gives the class for an argument of new", () => {
			expect.assertions(1);

			expect(uses("new Adapter(value());")).toStrictEqual(["constructed by Identifier"]);
		});
	});

	describe("when the value is stored", () => {
		it.each([
			["a variable declaration", "const app = await value();", "Identifier"],
			["a destructuring declaration", "const { server } = value();", "ObjectPattern"],
			["an assignment", "app = value();", "Identifier"],
			["an assignment to a property", "this.app = value();", "MemberExpression"]
		])("gives the target of %s", (_, statement, target) => {
			expect.assertions(1);

			expect(uses(statement)).toStrictEqual([`stored in ${target}`]);
		});
	});

	describe("when the value is not used", () => {
		it.each([
			["an expression statement", "value();"],
			["an awaited expression statement", "await value();"],
			["a void expression", "void value();"],
			["the right operand of a logical expression that is a statement", "ready && value();"]
		])("gives none for %s", (_, statement) => {
			expect.assertions(1);

			expect(uses(statement)).toStrictEqual(["none"]);
		});
	});

	describe("when the value goes anywhere else", () => {
		it.each([
			["a return", "function main() { return value(); }"],
			["an export", "export default value();"],
			["a property of an object", "const holder = { app: value() };"],
			["an element of an array", "const apps = [value()];"],
			["a member that is read", "const server = value().server;"],
			["a computed method", 'value()["listen"]();'],
			["a call of the value itself", "value()();"],
			["an argument after a spread", "setup(...options, value());"],
			["a spread argument", "setup(...value());"],
			["a compound assignment", "app ??= value();"],
			["a condition", "if (value()) {}"],
			["the right operand of a logical expression that is read", "const app = ready && value();"],
			["the left operand of a logical expression", "value() && start();"],
			["the class of a new expression", "new (value())();"]
		])("escapes for %s", (_, statement) => {
			expect.assertions(1);

			expect(uses(statement)).toStrictEqual(["escaped"]);
		});

		it.each([
			["null", (node: ESTree.Program) => node],
			["undefined", (node: ESTree.Program) => unsetRootParent(node)]
		])("escapes for a root whose parent is %s", (_, root) => {
			expect.assertions(1);

			const found = visitCode<string>("value();", "main.ts", (__, collect) => ({
				Program(node) {
					collect(describedUse(valueUse(root(node))));
				}
			}));

			expect(found).toStrictEqual(["escaped"]);
		});
	});
});
