import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { parameterReads } from "./parameter-reads";

/** The line of each read of the parameter at `index` of the function `setup` of `code`, or `null`. */
function readLines(index: number, ...code: string[]): (number[] | null)[] {
	return visitCode<number[] | null>(lines(...code), "setup.ts", (context, collect) => ({
		FunctionDeclaration(node) {
			if (node.id?.name === "setup") {
				const reads = parameterReads(context.sourceCode, node, index);

				collect(reads?.map((read) => read.loc.start.line) ?? null);
			}
		}
	}));
}

describe(parameterReads, () => {
	describe("when the parameter is a plain name that is never assigned", () => {
		it("gives its reads", () => {
			expect.assertions(1);

			const found = readLines(
				1,
				"function setup(options, app) {",
				"	app.listen();",
				"	configure(app, options);",
				"}"
			);

			expect(found).toStrictEqual([[2, 3]]);
		});

		it("gives nothing for a parameter that is never read", () => {
			expect.assertions(1);

			expect(readLines(0, "function setup(app) {}")).toStrictEqual([[]]);
		});

		it("leaves out a variable of an inner scope with the same name", () => {
			expect.assertions(1);

			const found = readLines(
				0,
				"function setup(app) {",
				"	app.init();",
				"	{",
				"		const app = create();",
				"		app.listen();",
				"	}",
				"}"
			);

			expect(found).toStrictEqual([[2]]);
		});
	});

	describe("when the parameter cannot stand for its argument", () => {
		it.each([
			["a missing parameter", 1, "function setup(app) {}"],
			["a destructured parameter", 0, "function setup({ server }) {}"],
			["a rest parameter", 0, "function setup(...apps) {}"],
			["a parameter with a default", 0, "function setup(app = fallback) {}"],
			["a parameter that is assigned again", 0, "function setup(app) { app = other; }"],
			["a function that declares this", 1, "function setup(this: Host, app) {}"]
		])("gives null for %s", (_, index, code) => {
			expect.assertions(1);

			expect(readLines(index, code)).toStrictEqual([null]);
		});
	});
});
