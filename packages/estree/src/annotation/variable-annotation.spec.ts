import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { variableAnnotation } from "./variable-annotation";

/** The source text of the annotation each `app;` statement of `code` reads, in source order. */
function annotations(...code: string[]): (string | null)[] {
	return visitCode<string | null>(lines(...code), "index.ts", (context, collect) => ({
		ExpressionStatement(node) {
			if (node.expression.type !== "Identifier") {
				return;
			}

			const type = variableAnnotation(context.sourceCode, node.expression);
			if (type === null) {
				collect(null);

				return;
			}

			collect(context.sourceCode.getText(type));
		}
	}));
}

describe(variableAnnotation, () => {
	describe("when the identifier refers to an annotated binding", () => {
		it.each([
			["a constant", ["const app: Application = create();", "app;"]],
			["a variable without an initializer", ["let app: Application;", "app;"]],
			["a parameter", ["function start(app: Application) {", "\tapp;", "}"]],
			["a parameter with a default value", ["function start(app: Application = create()) {", "\tapp;", "}"]],
			["a parameter of an arrow function", ["const start = (app: Application) => {", "\tapp;", "};"]],
			[
				"a parameter property",
				["class Server {", "\tconstructor(private app: Application) {", "\t\tapp;", "\t}", "}"]
			],
			["a variable read from a nested function", ["let app: Application;", "function start() {", "\tapp;", "}"]]
		])("returns the type of %s", (_, code) => {
			expect.assertions(1);

			expect(annotations(...code)).toStrictEqual(["Application"]);
		});

		it("returns the type of the closest declaration of a shadowed name", () => {
			expect.assertions(1);

			const found = annotations(
				"const app: Application = create();",
				"{",
				"\tconst app: Worker = spawn();",
				"\tapp;",
				"}"
			);

			expect(found).toStrictEqual(["Worker"]);
		});
	});

	describe("when the binding has no annotation of its own", () => {
		it.each([
			["a constant", ["const app = create();", "app;"]],
			["a parameter", ["function start(app) {", "\tapp;", "}"]],
			["a destructured constant", ["const { app }: Context = create();", "app;"]],
			["a destructured parameter", ["function start({ app }: Context) {", "\tapp;", "}"]]
		])("returns null for %s", (_, code) => {
			expect.assertions(1);

			expect(annotations(...code)).toStrictEqual([null]);
		});
	});

	describe("when the identifier does not refer to a variable or a parameter", () => {
		it.each([
			["an import", ['import { app } from "./app";', "app;"]],
			["a function", ["function app(): Application {", "\treturn create();", "}", "app;"]],
			["a class", ["class app {}", "app;"]],
			["an undeclared name", ["app;"]]
		])("returns null for %s", (_, code) => {
			expect.assertions(1);

			expect(annotations(...code)).toStrictEqual([null]);
		});
	});
});
