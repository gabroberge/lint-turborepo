import type { ESTree } from "@oxlint/plugins";

import { calledMethodName } from "./called-method-name";
import { MOCK_VALUE_METHODS } from "./mock-value-methods";

/**
 * The value-mocking method a call configures, such as `mockReturnValueOnce`
 * in `spy.mockReturnValueOnce(1)`. `null` for any other call.
 */
export function mockValueMethod(call: ESTree.CallExpression): string | null {
	const method = calledMethodName(call);
	if (method === null || !MOCK_VALUE_METHODS.has(method)) {
		return null;
	}

	return method;
}
