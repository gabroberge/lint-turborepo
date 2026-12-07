import { callExpression, identifier, memberExpression } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";

import { expectCall } from "./expect-call";

export function expectMatcher(name: string): ESTree.CallExpression {
	return callExpression(memberExpression(expectCall(), identifier(name)), [identifier("worker")]);
}
