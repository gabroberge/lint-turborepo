import { nonComputedMemberName, parentOf, wrappingAwaitedExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

export type ValueUse =
	| { call: ESTree.CallExpression; index: number; kind: "argument" }
	| { call: ESTree.CallExpression; kind: "method"; method: string }
	| { callee: ESTree.Expression; kind: "constructed" }
	| { kind: "escaped" }
	| { kind: "none" }
	| { kind: "stored"; target: ESTree.Node };

const ESCAPED: ValueUse = { kind: "escaped" };

const NONE: ValueUse = { kind: "none" };

/**
 * What the code does with a value where `node` evaluates to it, `await` and
 * transparent wrappers aside:
 * - `method`: a method is called on it;
 * - `argument`: it is an argument of a call, at `index`, with no spread
 *   before it;
 * - `constructed`: it is an argument of `new`, whose class is `callee`;
 * - `stored`: a variable declaration or an assignment gives it to `target`;
 * - `none`: its value is not used, as a statement or as the right operand
 *   of a logical expression that is one, or only its type is read;
 * - `escaped`: anything else. It is returned, exported, put in a property,
 *   an array or another expression, or a member is read on it without being
 *   called.
 *
 * Reads `parent`.
 */
export function valueUse(node: ESTree.Node): ValueUse {
	const value = wrappingAwaitedExpression(node);
	const parent = parentOf(value);
	if (parent === null) {
		return ESCAPED;
	}

	if (parent.type === "ExpressionStatement" || parent.type === "TSTypeQuery" || isVoid(parent)) {
		return NONE;
	}

	if (parent.type === "LogicalExpression" && parent.right === value && parent.parent.type === "ExpressionStatement") {
		return NONE;
	}

	if (parent.type === "VariableDeclarator" && parent.init === value) {
		return { kind: "stored", target: parent.id };
	}

	if (parent.type === "AssignmentExpression" && parent.operator === "=" && parent.right === value) {
		return { kind: "stored", target: parent.left };
	}

	if (parent.type === "MemberExpression" && parent.object === value) {
		return methodUse(parent);
	}

	if (parent.type === "CallExpression") {
		return argumentUse(parent, value);
	}

	if (parent.type === "NewExpression" && parent.callee !== value) {
		return { callee: parent.callee, kind: "constructed" };
	}

	return ESCAPED;
}

function argumentUse(call: ESTree.CallExpression, value: ESTree.Node): ValueUse {
	const index = call.arguments.findIndex((argument) => argument === value);
	const before = call.arguments.slice(0, Math.max(index, 0));
	if (index === -1 || before.some((argument) => argument.type === "SpreadElement")) {
		return ESCAPED;
	}

	return { call, index, kind: "argument" };
}

function isVoid(node: ESTree.Node): boolean {
	return node.type === "UnaryExpression" && node.operator === "void";
}

function methodUse(member: ESTree.MemberExpression): ValueUse {
	const call = member.parent;
	const method = nonComputedMemberName(member);
	if (call.type !== "CallExpression" || call.callee !== member || method === null) {
		return ESCAPED;
	}

	return { call, kind: "method", method };
}
