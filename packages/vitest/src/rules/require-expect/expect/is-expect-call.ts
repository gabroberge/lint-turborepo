import type { ESTree } from "@oxlint/plugins";

import { isExpectCallee } from "../../../test-call";
import { rootCallee } from "./root-callee";

/**
 * True for a call whose root callee identifier is `expect`
 * (`expect(...)`, `expect.assertions(...)`, `expect(...).toBe(...)`, etc.).
 * Does not match `notExpect` or `foo.expect`.
 */
export function isExpectCall(node: ESTree.CallExpression): boolean {
	return isExpectCallee(rootCallee(node.callee));
}
