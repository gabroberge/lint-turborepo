import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typedCallsNamed } from "../testing/typed-calls-named";
import { typedFile } from "../testing/typed-file";
import type { TypedValueUse } from "./value-use";
import { valueUse } from "./value-use";

/** A use as text: its kind, with the method, the argument index or the name it carries. */
function describedUse(use: TypedValueUse): string {
	if (use.kind === "method") {
		return `method ${use.method}`;
	}

	if (use.kind === "argument") {
		return `argument ${use.index}`;
	}

	if (use.kind === "stored") {
		return `stored in ${use.target.text}`;
	}

	if (use.kind === "constructed") {
		return `constructed by ${use.callee.getText()}`;
	}

	return use.kind;
}

/** What `code` does with the value of each `value()` it calls. */
function uses(...code: string[]): string[] {
	const { sourceFile } = typedFile(...code);

	return typedCallsNamed(sourceFile, "value").map((call) => describedUse(valueUse(ts, call)));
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

			expect(uses("new Adapter(value());")).toStrictEqual(["constructed by Adapter"]);
		});
	});

	describe("when a const declaration binds the value to a plain name", () => {
		it("gives the name", () => {
			expect.assertions(1);

			expect(uses("const app = await value();")).toStrictEqual(["stored in app"]);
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
			["a let declaration", "let app = value();"],
			["an exported const declaration", "export const app = value();"],
			["a destructuring declaration", "const { server } = value();"],
			["an assignment", "app = value();"],
			["a return", "function main() { return value(); }"],
			["a property of an object", "const holder = { app: value() };"],
			["a member that is read", "const server = value().server;"],
			["a computed method", 'value()["listen"]();'],
			["a call of the value itself", "value()();"],
			["an argument after a spread", "setup(...options, value());"],
			["a condition", "if (value()) {}"],
			["the right operand of a logical expression that is read", "const app = ready && value();"],
			["the left operand of a logical expression", "value() && start();"]
		])("escapes for %s", (_, statement) => {
			expect.assertions(1);

			expect(uses(statement)).toStrictEqual(["escaped"]);
		});
	});
});
