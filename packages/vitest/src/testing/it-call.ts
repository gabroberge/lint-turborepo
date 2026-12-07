import type { FunctionNode } from "@gabroberge/oxlint-estree";
import { arrowFunctionExpression, callExpression, identifier, stringLiteral } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";

/** An `it("test", callback)` call, with an empty arrow callback unless given. */
export function itCall(callback: FunctionNode = arrowFunctionExpression()): ESTree.CallExpression {
	return callExpression(identifier("it"), [stringLiteral("test"), callback]);
}
