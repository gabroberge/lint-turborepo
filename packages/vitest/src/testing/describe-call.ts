import type { FunctionNode } from "@gabroberge/oxlint-estree";
import { arrowFunctionExpression, callExpression, identifier, stringLiteral } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";

/** A `describe("suite", callback)` call, with an empty arrow callback unless given. */
export function describeCall(callback: FunctionNode = arrowFunctionExpression()): ESTree.CallExpression {
	return callExpression(identifier("describe"), [stringLiteral("suite"), callback]);
}
