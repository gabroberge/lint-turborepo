import { callExpression, identifier, memberExpression } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";

import { expectCall } from "./expect-call";

export function expectDefined(value: ESTree.Expression = identifier("worker")): ESTree.CallExpression {
	return callExpression(memberExpression(expectCall(value), identifier("toBeDefined")));
}
