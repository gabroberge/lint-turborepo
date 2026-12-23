import ts from "typescript";
import { describe, expect, it } from "vitest";

import { reachText } from "../testing/reach-text";
import { typedCallsNamed } from "../testing/typed-calls-named";
import { typedFile } from "../testing/typed-file";
import { relativeReach } from "./relative-reach";

/** Where each `probe()` of `code` stands relative to the function `setup` it declares at its top. */
function inFunction(...code: string[]): string[] {
	const { sourceFile } = typedFile(...code);
	const setup = sourceFile.statements.find(
		(statement) => ts.isFunctionDeclaration(statement) && statement.name?.text === "setup"
	);
	if (setup === undefined) {
		throw new Error("inFunction: the code declares no setup()");
	}

	return typedCallsNamed(setup, "probe").map((probe) => positionText(setup, probe));
}

/** Where each `probe()` of `code` stands relative to its first `anchor()`. */
function positions(...code: string[]): string[] {
	const { sourceFile } = typedFile(...code);
	const [anchor] = typedCallsNamed(sourceFile, "anchor");
	if (anchor === undefined) {
		throw new Error("positions: the code calls no anchor()");
	}

	return typedCallsNamed(sourceFile, "probe").map((probe) => positionText(anchor, probe));
}

/** Where `node` stands relative to `anchor`, as text: its reach, or `closure` with the kind of the function. */
function positionText(anchor: ts.Node, node: ts.Node): string {
	const position = relativeReach(ts, anchor, node);
	if (position.kind === "closure") {
		return `closure ${ts.SyntaxKind[position.function.kind]}`;
	}

	return reachText(position.reach);
}

describe(relativeReach, () => {
	describe("when nothing stands between the anchor and the node", () => {
		it.each([
			["a later statement", ["anchor();", "probe();"]],
			["an earlier statement", ["probe();", "anchor();"]],
			["the test of an if", ["anchor();", "if (probe()) {}"]],
			["the body and the finalizer of a try", ["anchor();", "try { probe(); } finally { probe(); }"]],
			["the left of a logical expression", ["anchor();", "probe() && ready;"]],
			["a condition around both", ["if (ready) {", "	anchor();", "	probe();", "}"]],
			[
				"an exit written before the anchor",
				["function main() {", "	if (off) { return; }", "	anchor();", "	probe();", "}"]
			],
			[
				"the return of a function nested between the two",
				["anchor();", "const stop = () => { return 1; };", "probe();"]
			]
		])("always runs for %s", (_, code) => {
			expect.assertions(1);

			expect(new Set(positions(...code))).toStrictEqual(new Set(["always"]));
		});
	});

	describe("when a condition decides", () => {
		it.each([
			["an if without else", "if (ready) { probe(); }"],
			["an else if chain without a final else", "if (ready) {} else if (other) { probe(); }"],
			["a for of loop", "for (const item of items) { probe(); }"],
			["a while loop", "while (ready) { probe(); }"],
			["a switch case", "switch (kind) { case 1: probe(); }"],
			["a catch clause", "try {} catch { probe(); }"],
			["the right of a logical expression", "ready && probe();"],
			["the right of a nullish coalescing", "ready ?? probe();"],
			["a branch of a conditional expression", "ready ? probe() : 0;"],
			["a branch of a chain inside another chain", "if (a) { if (b) { probe(); } else {} } else {}"]
		])("is conditional in %s", (_, statement) => {
			expect.assertions(1);

			expect(positions("anchor();", statement)).toStrictEqual(["conditional"]);
		});
	});

	describe("when the node is in a branch of an if / else chain", () => {
		it("gives the branch and the size of the chain", () => {
			expect.assertions(1);

			const found = positions(
				"anchor();",
				"if (a) { probe(); } else if (b) { probe(); } else { probe(); }",
				"if (c) { probe(); } else { probe(); }"
			);

			expect(found).toStrictEqual(["branch 1/3", "branch 2/3", "branch 3/3", "branch 1/2", "branch 2/2"]);
		});
	});

	describe("when a statement between the two may leave", () => {
		it.each([
			["a return", "if (off) { return; }"],
			["a throw", "if (off) { throw new Error('off'); }"]
		])("comes after an exit for %s", (_, statement) => {
			expect.assertions(1);

			expect(
				positions("function main() {", "	anchor();", `	${statement}`, "	probe();", "}")
			).toStrictEqual(["after-exit"]);
		});
	});

	describe("when a function stands between the two", () => {
		it("gives the outermost function that does not hold the anchor", () => {
			expect.assertions(1);

			const found = positions("anchor();", "function outer() {", "	return () => probe();", "}");

			expect(found).toStrictEqual(["closure FunctionDeclaration"]);
		});
	});

	describe("when the anchor is a function", () => {
		it("gives the reach of a node of its body, and a closure for a function nested in it", () => {
			expect.assertions(1);

			const found = inFunction(
				"function setup() {",
				"	probe();",
				"	if (ready) { probe(); }",
				"	later(() => probe());",
				"	if (off) { return; }",
				"	probe();",
				"}"
			);

			expect(found).toStrictEqual(["always", "conditional", "closure ArrowFunction", "after-exit"]);
		});
	});
});
