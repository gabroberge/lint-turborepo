import type { Call, SafeCall } from "@angular/compiler";

import { expressionType } from "./expression-type";
import { isStateRead } from "./is-state-read";
import type { TemplateScope } from "./template-scope";

/**
 * A call is reported only when its callee's type is known, callable, and
 * neither a signal nor a Signal Forms field: an unknown type is not reported.
 */
export function isMethodCall(call: Call | SafeCall, scope: TemplateScope): boolean {
	const calleeType = expressionType(call.receiver, scope);
	if (calleeType === null) {
		return false;
	}

	const type = scope.checker.getNonNullableType(calleeType);

	return type.getCallSignatures().length > 0 && !isStateRead(type, scope.checker);
}
