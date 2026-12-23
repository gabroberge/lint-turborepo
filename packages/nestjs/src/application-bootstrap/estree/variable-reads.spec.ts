import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { variableReads } from "./variable-reads";

/** The line of each read of the variables `code` declares with `let`. */
function readLines(...code: string[]): number[] {
	return visitCode<number>(lines(...code), "main.ts", (context, collect) => ({
		VariableDeclaration(node) {
			if (node.kind !== "let") {
				return;
			}

			for (const variable of context.sourceCode.getDeclaredVariables(node)) {
				for (const read of variableReads(variable)) {
					collect(read.loc.start.line);
				}
			}
		}
	}));
}

describe(variableReads, () => {
	describe("when a variable is read and written", () => {
		it("gives the identifiers that read it and leaves out those that only write it", () => {
			expect.assertions(1);

			const found = readLines("let app = create();", "app = create();", "app.listen();", "setup(app);");

			expect(found).toStrictEqual([3, 4]);
		});
	});

	describe("when a variable is never read", () => {
		it("gives nothing", () => {
			expect.assertions(1);

			expect(readLines("let app = create();")).toStrictEqual([]);
		});
	});
});
