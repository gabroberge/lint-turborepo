import { lines, unsetRootParent, visitCode } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { callsNamed } from "../testing/calls-named";
import { reachText } from "../testing/reach-text";
import { relativeReach } from "./relative-reach";

/** The first `name()` under `root`; throws when there is none. */
function firstCall(root: ESTree.Node, name: string): ESTree.CallExpression {
	const [call] = callsNamed(root, name);
	if (call === undefined) {
		throw new Error(`firstCall: the code calls no ${name}()`);
	}

	return call;
}

/** Where each `probe()` of `code` stands relative to the function `setup` it declares at its top. */
function inFunction(...code: string[]): string[] {
	return visitCode<string>(lines(...code), "main.ts", (_, collect) => ({
		FunctionDeclaration(node) {
			if (node.id?.name !== "setup") {
				return;
			}

			for (const probe of callsNamed(node, "probe")) {
				collect(positionText(node, probe));
			}
		}
	}));
}

/** Where each `probe()` of `code` stands relative to its first `anchor()`. */
function positions(...code: string[]): string[] {
	return visitCode<string>(lines(...code), "main.ts", (_, collect) => ({
		Program(node) {
			const anchor = firstCall(node, "anchor");

			for (const probe of callsNamed(node, "probe")) {
				collect(positionText(anchor, probe));
			}
		}
	}));
}

/** Where `node` stands relative to `anchor`, as text: its reach, or `closure`. */
function positionText(anchor: ESTree.Node, node: ESTree.Node): string {
	const position = relativeReach(anchor, node);
	if (position.kind === "closure") {
		return "closure";
	}

	return reachText(position.reach);
}

describe(relativeReach, () => {
	describe("when nothing stands between the anchor and the node", () => {
		it.each([
			["a later statement", ["anchor();", "probe();"]],
			["an earlier statement", ["probe();", "anchor();"]],
			["the test of an if", ["anchor();", "if (probe()) {}"]],
			["a block", ["anchor();", "{ probe(); }"]],
			["the body and the finalizer of a try", ["anchor();", "try { probe(); } finally { probe(); }"]],
			["the left of a logical expression", ["anchor();", "probe() && ready;"]],
			["the test of a conditional expression", ["anchor();", "probe() ? 1 : 2;"]]
		])("always runs in %s", (_, code) => {
			expect.assertions(1);

			expect(new Set(positions(...code))).toStrictEqual(new Set(["always"]));
		});

		it("ignores a condition around both", () => {
			expect.assertions(1);

			expect(positions("if (ready) {", "	anchor();", "	probe();", "}")).toStrictEqual(["always"]);
		});

		it("ignores an exit written before the anchor", () => {
			expect.assertions(1);

			expect(
				positions("function main() {", "	if (off) { return; }", "	anchor();", "	probe();", "}")
			).toStrictEqual(["always"]);
		});

		it("ignores the return of a function nested between the two", () => {
			expect.assertions(1);

			expect(positions("anchor();", "const stop = () => { return 1; };", "probe();")).toStrictEqual(["always"]);
		});
	});

	describe("when a condition decides", () => {
		it.each([
			["an if without else", "if (ready) { probe(); }"],
			["an else if chain without a final else", "if (ready) {} else if (other) { probe(); }"],
			["a for loop", "for (;;) { probe(); }"],
			["a for of loop", "for (const item of items) { probe(); }"],
			["a while loop", "while (ready) { probe(); }"],
			["a switch case", "switch (kind) { case 1: probe(); }"],
			["a catch clause", "try {} catch { probe(); }"],
			["the right of a logical expression", "ready && probe();"],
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

		it("tells two chains apart by where they start", () => {
			expect.assertions(1);

			const statements = visitCode<number>(
				lines("anchor();", "if (a) { probe(); } else {}", "if (b) { probe(); } else {}"),
				"main.ts",
				(_, collect) => ({
					Program(node) {
						const anchor = firstCall(node, "anchor");

						for (const probe of callsNamed(node, "probe")) {
							const position = relativeReach(anchor, probe);
							if (position.kind === "reach" && position.reach.kind === "branch") {
								collect(position.reach.statement);
							}
						}
					}
				})
			);

			expect(statements).toStrictEqual([10, 38]);
		});
	});

	describe("when a statement between the two may leave", () => {
		it.each([
			["a return", "if (off) { return; }"],
			["a throw", "if (off) { throw new Error('off'); }"],
			["a return in a loop", "for (const item of items) { if (item) { return; } }"]
		])("comes after an exit for %s", (_, statement) => {
			expect.assertions(1);

			expect(
				positions("function main() {", "	anchor();", `	${statement}`, "	probe();", "}")
			).toStrictEqual(["after-exit"]);
		});

		it("lets an exit win over a single branch", () => {
			expect.assertions(1);

			const found = positions(
				"function main() {",
				"	anchor();",
				"	if (off) { return; }",
				"	if (a) { probe(); } else {}",
				"}"
			);

			expect(found).toStrictEqual(["after-exit"]);
		});
	});

	describe("when a function stands between the two", () => {
		it("gives a closure for a node in a function that does not hold the anchor", () => {
			expect.assertions(1);

			expect(positions("anchor();", "stop(() => { probe(); });")).toStrictEqual(["closure"]);
		});

		it("gives the outermost function", () => {
			expect.assertions(1);

			const found = visitCode<string>(
				lines("anchor();", "function outer() {", "	return () => probe();", "}"),
				"main.ts",
				(_, collect) => ({
					Program(node) {
						const position = relativeReach(firstCall(node, "anchor"), firstCall(node, "probe"));
						if (position.kind === "closure") {
							collect(position.function.type);
						}
					}
				})
			);

			expect(found).toStrictEqual(["FunctionDeclaration"]);
		});
	});

	describe("when the anchor is a function", () => {
		it("gives the reach of a node of its body", () => {
			expect.assertions(1);

			const found = inFunction(
				"function setup() {",
				"	probe();",
				"	if (ready) { probe(); }",
				"	if (off) { return; }",
				"	probe();",
				"}"
			);

			expect(found).toStrictEqual(["always", "conditional", "after-exit"]);
		});

		it("gives a closure for a node of a function nested in it", () => {
			expect.assertions(1);

			expect(inFunction("function setup() {", "	later(() => probe());", "}")).toStrictEqual(["closure"]);
		});
	});

	describe("when the root has an undefined parent", () => {
		it("gives the reach of a later statement", () => {
			expect.assertions(1);

			const found = visitCode<string>(lines("anchor();", "if (ready) { probe(); }"), "main.ts", (_, collect) => ({
				Program(node) {
					unsetRootParent(node);
					collect(positionText(firstCall(node, "anchor"), firstCall(node, "probe")));
				}
			}));

			expect(found).toStrictEqual(["conditional"]);
		});
	});
});
