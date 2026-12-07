import { identifier } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";

import { call } from "./call";

export function expectCall(value: object = identifier("worker")): ESTree.CallExpression {
	return call(identifier("expect"), [value]);
}
