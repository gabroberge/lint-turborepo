import { callExpression, identifier } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";

export function expectCall(): ESTree.CallExpression {
	return callExpression(identifier("expect"));
}
