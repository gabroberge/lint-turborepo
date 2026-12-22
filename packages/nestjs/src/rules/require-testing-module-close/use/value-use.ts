import {
	calledName,
	nonComputedMemberName,
	variableInScope,
	wrappingAwaitedExpression
} from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode, Variable } from "@oxlint/plugins";

export type ValueUse =
	| { call: ESTree.CallExpression; kind: "closed" }
	| { call: ESTree.CallExpression; kind: "derived" }
	| { kind: "none" }
	| { kind: "released" }
	| { kind: "stored"; variable: Variable };

const DERIVING_METHODS = new Set(["createNestApplication", "createNestMicroservice", "init"]);

const PROMISE_METHODS = new Set(["catch", "finally", "then"]);

/**
 * What the code does with a testing module or application where `node`
 * evaluates to it, `await` and transparent wrappers aside:
 * - `closed`: a closing method is called on it, or it is an argument of a
 *   function or method with a closing name;
 * - `derived`: the call gives the application created from it, or itself
 *   once initialized;
 * - `stored`: a variable declaration or an assignment binds it to a name;
 * - `none`: it is only read, as in `moduleRef.get(UsersService)`, or its
 *   value is not used;
 * - `released`: the value leaves the reach of the analysis. It is returned,
 *   passed to another function, handled as a promise, destructured, or put
 *   in a property or in any other expression.
 *
 * Resolves names in scope: call it while visiting.
 */
export function valueUse(sourceCode: SourceCode, node: ESTree.Node, closingNames: ReadonlySet<string>): ValueUse {
	const value = wrappingAwaitedExpression(node);
	const { parent } = value;

	if (parent?.type === "ExpressionStatement") {
		return { kind: "none" };
	}

	if (parent?.type === "VariableDeclarator") {
		return storedIn(sourceCode, parent.id);
	}

	if (parent?.type === "AssignmentExpression" && parent.right === value) {
		return storedIn(sourceCode, parent.left);
	}

	if (parent?.type === "MemberExpression" && parent.object === value) {
		return memberUse(parent, closingNames);
	}

	if (parent?.type === "CallExpression" && parent.callee !== value && isClosingName(parent, closingNames)) {
		return { call: parent, kind: "closed" };
	}

	return { kind: "released" };
}

function isClosingName(call: ESTree.CallExpression, closingNames: ReadonlySet<string>): boolean {
	const name = calledName(call);

	return name !== null && closingNames.has(name);
}

function memberUse(member: ESTree.MemberExpression, closingNames: ReadonlySet<string>): ValueUse {
	const call = member.parent;
	const method = nonComputedMemberName(member);
	if (call.type !== "CallExpression" || call.callee !== member || method === null) {
		return { kind: "none" };
	}

	if (closingNames.has(method)) {
		return { call, kind: "closed" };
	}

	if (DERIVING_METHODS.has(method)) {
		return { call, kind: "derived" };
	}

	if (PROMISE_METHODS.has(method)) {
		return { kind: "released" };
	}

	return { kind: "none" };
}

function storedIn(sourceCode: SourceCode, target: ESTree.Node): ValueUse {
	if (target.type !== "Identifier") {
		return { kind: "released" };
	}

	const variable = variableInScope(sourceCode.getScope(target), target.name);
	if (variable === null) {
		return { kind: "released" };
	}

	return { kind: "stored", variable };
}
