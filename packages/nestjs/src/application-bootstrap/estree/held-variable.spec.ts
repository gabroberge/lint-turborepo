import { lines, unsetRootParent, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { callsNamed } from "../testing/calls-named";
import { heldVariable } from "./held-variable";
import { valueUse } from "./value-use";

/**
 * The name of the variable that holds the value of each `value()` of `code`
 * that is stored, the call being the anchor, or `null` when it cannot be
 * followed.
 */
function held(...code: string[]): (string | null)[] {
	return visitCode<string | null>(lines(...code), "main.ts", (context, collect) => ({
		"Program:exit"(node) {
			for (const call of callsNamed(node, "value")) {
				const use = valueUse(call);
				if (use.kind === "stored") {
					collect(heldVariable(context.sourceCode, use.target, call)?.name ?? null);
				}
			}
		}
	}));
}

describe(heldVariable, () => {
	describe("when a variable of the same function is written once", () => {
		it.each([
			["a const", ["function main() {", "	const app = value();", "}"]],
			["a let that is never assigned again", ["function main() {", "	let app = value();", "}"]],
			[
				"a variable assigned once after its declaration",
				["function main() {", "	let app;", "	app = value();", "}"]
			],
			[
				"a variable of a block of the function",
				["function main() {", "	if (ready) {", "		const app = value();", "	}", "}"]
			],
			["a variable at the top of the file", ["const app = await value();"]]
		])("gives %s", (_, code) => {
			expect.assertions(1);

			expect(held(...code)).toStrictEqual(["app"]);
		});
	});

	describe("when the variable cannot be followed", () => {
		it.each([
			["a variable assigned again", ["function main() {", "	let app = value();", "	app = other;", "}"]],
			["an exported variable", ["export const app = value();"]],
			["a variable declared outside the function", ["let app;", "function main() {", "	app = value();", "}"]],
			["a parameter", ["function main(app) {", "	app = value();", "}"]],
			["a destructuring pattern", ["function main() {", "	const { server } = value();", "}"]],
			["a property", ["function main() {", "	this.app = value();", "}"]],
			["an undeclared name", ["function main() {", "	app = value();", "}"]]
		])("gives null for %s", (_, code) => {
			expect.assertions(1);

			expect(held(...code)).toStrictEqual([null]);
		});
	});

	describe("when the root has an undefined parent", () => {
		it("gives a variable written once at the top of the file", () => {
			expect.assertions(1);

			const found = visitCode<string | null>("const app = value();", "main.ts", (context, collect) => ({
				VariableDeclarator(node) {
					unsetRootParent(node);
					collect(heldVariable(context.sourceCode, node.id, node)?.name ?? null);
				}
			}));

			expect(found).toStrictEqual(["app"]);
		});
	});
});
