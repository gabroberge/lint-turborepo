import { callExpression, identifier } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";

export function expectCall(value: ESTree.Expression = identifier("worker")): ESTree.CallExpression {
	return callExpression(identifier("expect"), [value]);
}
