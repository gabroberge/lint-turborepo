import {
	arrayExpression,
	blockStatement,
	callExpression,
	expressionStatement,
	identifier,
	withParents
} from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { traverse } from "./traverse";

function names(root: ESTree.Node, visit: (node: ESTree.Node) => "skip" | "stop" | undefined): string[] {
	const visited: string[] = [];

	traverse(root, (node) => {
		if (node.type === "Identifier") {
			visited.push(node.name);
		}

		return visit(node);
	});

	return visited;
}

describe(traverse, () => {
	it("should visit every descendant depth first", () => {
		expect.assertions(1);

		const root = arrayExpression([
			arrayExpression([identifier("first"), identifier("second")]),
			identifier("third")
		]);

		expect(names(root, () => undefined)).toStrictEqual(["first", "second", "third"]);
	});

	it("should not follow parent links", () => {
		expect.assertions(1);

		const inner = identifier("inner");
		withParents(blockStatement([expressionStatement(identifier("outer")), expressionStatement(inner)]));

		expect(names(inner, () => undefined)).toStrictEqual(["inner"]);
	});

	it("should ignore the children of a skipped node and keep walking", () => {
		expect.assertions(1);

		const root = blockStatement([
			expressionStatement(callExpression(identifier("skipped"), [identifier("hidden")])),
			expressionStatement(identifier("after"))
		]);

		const visited = names(root, (node) => {
			if (node.type === "CallExpression") {
				return "skip";
			}

			return undefined;
		});

		expect(visited).toStrictEqual(["after"]);
	});

	it("should end the whole walk when a visit stops it", () => {
		expect.assertions(1);

		const root = blockStatement([
			expressionStatement(identifier("first")),
			expressionStatement(callExpression(identifier("after"), [identifier("nested")]))
		]);

		const visited = names(root, (node) => {
			if (node.type === "Identifier" && node.name === "first") {
				return "stop";
			}

			return undefined;
		});

		expect(visited).toStrictEqual(["first"]);
	});

	it("should visit a node shared by two parents once", () => {
		expect.assertions(1);

		const shared = identifier("shared");
		const root = blockStatement([expressionStatement(shared), expressionStatement(shared)]);

		expect(names(root, () => undefined)).toStrictEqual(["shared"]);
	});
});
