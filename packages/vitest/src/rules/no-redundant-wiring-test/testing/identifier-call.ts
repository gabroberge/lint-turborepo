import { identifier } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";

import { call } from "./call";

export function identifierCall(name: string): ESTree.CallExpression {
	return call(identifier(name), []);
}
