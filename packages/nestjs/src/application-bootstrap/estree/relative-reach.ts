import type { FunctionNode } from "@gabroberge/oxlint-estree";
import { isFunctionNode, parentOf, startOf, statementList, traverse } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import type { Reach } from "../model/reach";
import { combinedReach } from "../policy/combined-reach";

export type Position = { function: FunctionNode; kind: "closure" } | { kind: "reach"; reach: Reach };

const ALWAYS: Reach = { kind: "always" };

const CONDITIONAL: Reach = { kind: "conditional" };

const CONDITIONAL_PARENTS = new Set([
	"AccessorProperty",
	"DoWhileStatement",
	"ForInStatement",
	"ForOfStatement",
	"ForStatement",
	"LabeledStatement",
	"PropertyDefinition",
	"SwitchCase",
	"WhileStatement"
]);

/**
 * Where `node` stands relative to `anchor`, read on the way from `node` up
 * to the first node that also holds `anchor`: the anchor itself when it is a
 * function `node` is in.
 * - `reach`: whether `node` runs whenever `anchor` does. Only what lies
 *   below the node that holds both counts, so a condition around the two
 *   decides nothing, and neither does an exit written before the anchor.
 * - `closure`: a function that does not hold `anchor` is on the way, so
 *   `node` runs when that function is called. The outermost one is given.
 *
 * Reads `parent`.
 */
export function relativeReach(anchor: ESTree.Node, node: ESTree.Node): Position {
	const around = withAncestors(anchor);
	const after = startOf(anchor);
	const reaches: Reach[] = [];
	let closure: FunctionNode | null = null;
	let child = node;
	let parent = parentOf(child);

	while (!around.has(child) && parent !== null) {
		if (isFunctionNode(parent) && !around.has(parent)) {
			closure = parent;
		}

		reaches.push(stepReach(parent, child, after));
		child = parent;
		parent = parentOf(child);
	}

	if (closure !== null) {
		return { function: closure, kind: "closure" };
	}

	return { kind: "reach", reach: combinedReach(reaches) };
}

/** The branches of the `if` / `else` chain `top` opens, or `null` when it has no final `else`. */
function chainBranches(top: ESTree.IfStatement): ESTree.Node[] | null {
	const branches: ESTree.Node[] = [];
	let current = top;

	while (current.alternate?.type === "IfStatement") {
		branches.push(current.consequent);
		current = current.alternate;
	}

	if (current.alternate === null) {
		return null;
	}

	return [...branches, current.consequent, current.alternate];
}

function chainTop(statement: ESTree.IfStatement): ESTree.IfStatement {
	let top = statement;

	while (top.parent.type === "IfStatement" && top.parent.alternate === top) {
		top = top.parent;
	}

	return top;
}

function exits(statement: ESTree.Node): boolean {
	let found = false;

	traverse(statement, (node) => {
		if (isFunctionNode(node)) {
			return "skip";
		}

		if (node.type !== "ReturnStatement" && node.type !== "ThrowStatement") {
			return undefined;
		}

		found = true;

		return "stop";
	});

	return found;
}

function ifReach(statement: ESTree.IfStatement, child: ESTree.Node): Reach {
	// An `else if` is a link of the chain: the branch below it has already said where it stands.
	if (child === statement.test || (child === statement.alternate && child.type === "IfStatement")) {
		return ALWAYS;
	}

	const top = chainTop(statement);
	const branches = chainBranches(top);
	if (branches === null) {
		return CONDITIONAL;
	}

	return { count: branches.length, index: branches.indexOf(child), kind: "branch", statement: startOf(top) };
}

function isConditionalStep(parent: ESTree.Node, child: ESTree.Node): boolean {
	if (CONDITIONAL_PARENTS.has(parent.type)) {
		return true;
	}

	if (parent.type === "TryStatement") {
		return child === parent.handler;
	}

	if (parent.type === "ConditionalExpression") {
		return child !== parent.test;
	}

	if (parent.type === "LogicalExpression") {
		return child !== parent.left;
	}

	return false;
}

function stepReach(parent: ESTree.Node, child: ESTree.Node, after: number): Reach {
	if (parent.type === "IfStatement") {
		return ifReach(parent, child);
	}

	if (isConditionalStep(parent, child)) {
		return CONDITIONAL;
	}

	const start = startOf(child);
	const between = statementList(parent).filter((statement) => {
		const position = startOf(statement);

		return position > after && position < start;
	});
	if (between.some(exits)) {
		return { kind: "after-exit" };
	}

	return ALWAYS;
}

function withAncestors(node: ESTree.Node): Set<ESTree.Node> {
	const nodes = new Set<ESTree.Node>();

	for (let current: ESTree.Node | null = node; current !== null; current = parentOf(current)) {
		nodes.add(current);
	}

	return nodes;
}
