import type { TypeScript } from "@gabroberge/typescript-ast";
import { isExported } from "@gabroberge/typescript-ast";
import type {
	CallExpression,
	Expression,
	Identifier,
	Node,
	PropertyAccessExpression,
	VariableDeclaration
} from "typescript";

import { isShortCircuit } from "./is-short-circuit";

export type TypedValueUse =
	| { call: CallExpression; index: number; kind: "argument" }
	| { call: CallExpression; kind: "method"; method: string }
	| { callee: Expression; kind: "constructed" }
	| { kind: "escaped" }
	| { kind: "none" }
	| { kind: "stored"; target: Identifier };

const ESCAPED: TypedValueUse = { kind: "escaped" };

const NONE: TypedValueUse = { kind: "none" };

/**
 * What the code does with a value where `node` evaluates to it in a
 * TypeScript tree, `await` and transparent wrappers aside: the counterpart
 * of the ESTree reader of the same name. It is stricter on one point: only a
 * `const` declaration that binds a plain name and is not exported stores the
 * value, and an assignment makes it escape.
 */
export function valueUse(ts: TypeScript, node: Node): TypedValueUse {
	const value = wrappingExpression(ts, node);
	const { parent } = value;

	if (ts.isExpressionStatement(parent) || ts.isVoidExpression(parent) || ts.isTypeQueryNode(parent)) {
		return NONE;
	}

	if (isShortCircuit(ts, parent) && parent.right === value && ts.isExpressionStatement(parent.parent)) {
		return NONE;
	}

	if (ts.isVariableDeclaration(parent) && parent.initializer === value) {
		return storedIn(ts, parent);
	}

	if (ts.isPropertyAccessExpression(parent) && parent.expression === value) {
		return methodUse(ts, parent);
	}

	if (ts.isCallExpression(parent)) {
		return argumentUse(ts, parent, value);
	}

	if (ts.isNewExpression(parent) && parent.expression !== value) {
		return { callee: parent.expression, kind: "constructed" };
	}

	return ESCAPED;
}

function argumentUse(ts: TypeScript, call: CallExpression, value: Node): TypedValueUse {
	const index = call.arguments.findIndex((argument) => argument === value);
	const before = call.arguments.slice(0, Math.max(index, 0));
	if (index === -1 || before.some((argument) => ts.isSpreadElement(argument))) {
		return ESCAPED;
	}

	return { call, index, kind: "argument" };
}

function isWrapper(ts: TypeScript, node: Node): boolean {
	return (
		ts.isAwaitExpression(node) ||
		ts.isAsExpression(node) ||
		ts.isNonNullExpression(node) ||
		ts.isParenthesizedExpression(node) ||
		ts.isSatisfiesExpression(node) ||
		ts.isTypeAssertionExpression(node)
	);
}

function methodUse(ts: TypeScript, member: PropertyAccessExpression): TypedValueUse {
	const call = member.parent;
	if (!ts.isCallExpression(call) || call.expression !== member) {
		return ESCAPED;
	}

	return { call, kind: "method", method: member.name.text };
}

function storedIn(ts: TypeScript, declaration: VariableDeclaration): TypedValueUse {
	const isConstant = (ts.getCombinedNodeFlags(declaration) & ts.NodeFlags.Const) !== 0;
	if (!isConstant || !ts.isIdentifier(declaration.name)) {
		return ESCAPED;
	}

	// Another file may use an exported constant, and only its own file is read.
	if (isExported(ts, declaration.parent.parent)) {
		return ESCAPED;
	}

	return { kind: "stored", target: declaration.name };
}

function wrappingExpression(ts: TypeScript, node: Node): Node {
	let current = node;

	while (isWrapper(ts, current.parent)) {
		current = current.parent;
	}

	return current;
}
