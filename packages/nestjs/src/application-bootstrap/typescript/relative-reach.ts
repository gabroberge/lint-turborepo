import type { TypeScript } from "@gabroberge/typescript-ast";
import type { IfStatement, Node, SignatureDeclaration } from "typescript";

import type { Reach } from "../model/reach";
import { combinedReach } from "../policy/combined-reach";
import { isShortCircuit } from "./is-short-circuit";

export type TypedPosition = { function: SignatureDeclaration; kind: "closure" } | { kind: "reach"; reach: Reach };

const ALWAYS: Reach = { kind: "always" };

const CONDITIONAL: Reach = { kind: "conditional" };

/**
 * Where `node` stands relative to `anchor` in a TypeScript tree: the
 * counterpart of the ESTree reader of the same name, with the same contract.
 */
export function relativeReach(ts: TypeScript, anchor: Node, node: Node): TypedPosition {
	const around = withAncestors(ts, anchor);
	const reaches: Reach[] = [];
	let closure: SignatureDeclaration | null = null;
	let child = node;

	while (!around.has(child) && !ts.isSourceFile(child)) {
		const { parent } = child;
		if (ts.isFunctionLike(parent) && !around.has(parent)) {
			closure = parent;
		}

		reaches.push(stepReach(ts, parent, child, anchor.pos));
		child = parent;
	}

	if (closure !== null) {
		return { function: closure, kind: "closure" };
	}

	return { kind: "reach", reach: combinedReach(reaches) };
}

/** The branches of the `if` / `else` chain `top` opens, or `null` when it has no final `else`. */
function chainBranches(ts: TypeScript, top: IfStatement): Node[] | null {
	const branches: Node[] = [];
	let current = top;

	while (current.elseStatement !== undefined && ts.isIfStatement(current.elseStatement)) {
		branches.push(current.thenStatement);
		current = current.elseStatement;
	}

	if (current.elseStatement === undefined) {
		return null;
	}

	return [...branches, current.thenStatement, current.elseStatement];
}

function chainTop(ts: TypeScript, statement: IfStatement): IfStatement {
	let top = statement;

	while (ts.isIfStatement(top.parent) && top.parent.elseStatement === top) {
		top = top.parent;
	}

	return top;
}

function exits(ts: TypeScript, node: Node): boolean {
	if (ts.isFunctionLike(node)) {
		return false;
	}

	if (ts.isReturnStatement(node) || ts.isThrowStatement(node)) {
		return true;
	}

	return ts.forEachChild(node, (child) => exits(ts, child)) ?? false;
}

function ifReach(ts: TypeScript, statement: IfStatement, child: Node): Reach {
	// An `else if` is a link of the chain: the branch below it has already said where it stands.
	if (child === statement.expression || (child === statement.elseStatement && ts.isIfStatement(child))) {
		return ALWAYS;
	}

	const top = chainTop(ts, statement);
	const branches = chainBranches(ts, top);
	if (branches === null) {
		return CONDITIONAL;
	}

	return { count: branches.length, index: branches.indexOf(child), kind: "branch", statement: top.getStart() };
}

function isConditionalStep(ts: TypeScript, parent: Node, child: Node): boolean {
	if (ts.isIterationStatement(parent, false) || ts.isLabeledStatement(parent) || ts.isCaseOrDefaultClause(parent)) {
		return true;
	}

	if (ts.isPropertyDeclaration(parent)) {
		return true;
	}

	if (ts.isTryStatement(parent)) {
		return child === parent.catchClause;
	}

	if (ts.isConditionalExpression(parent)) {
		return child !== parent.condition;
	}

	return isShortCircuit(ts, parent) && child !== parent.left;
}

function statementsOf(ts: TypeScript, node: Node): readonly Node[] {
	if (ts.isBlock(node) || ts.isSourceFile(node) || ts.isModuleBlock(node)) {
		return node.statements;
	}

	return [];
}

function stepReach(ts: TypeScript, parent: Node, child: Node, after: number): Reach {
	if (ts.isIfStatement(parent)) {
		return ifReach(ts, parent, child);
	}

	if (isConditionalStep(ts, parent, child)) {
		return CONDITIONAL;
	}

	const between = statementsOf(ts, parent).filter((statement) => statement.pos > after && statement.pos < child.pos);
	if (between.some((statement) => exits(ts, statement))) {
		return { kind: "after-exit" };
	}

	return ALWAYS;
}

function withAncestors(ts: TypeScript, node: Node): Set<Node> {
	const nodes = new Set<Node>([node]);
	let current = node;

	while (!ts.isSourceFile(current)) {
		current = current.parent;
		nodes.add(current);
	}

	return nodes;
}
