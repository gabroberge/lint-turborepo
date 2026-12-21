import type { AST, Call, SafeCall } from "@angular/compiler";

import type { TemplateScope } from "../types/template-scope";
import { hostTemplate } from "./host-template";

export interface HostCall {
	call: Call | SafeCall;
	callee: AST;
	scope: TemplateScope;
}

/**
 * The call at `index` among the calls of `template`, in collecting order,
 * counted from the end when negative, with its callee and the scope that
 * types it against `Host`. Throws when there is no call there.
 */
export function hostCall(template: string, index = 0): HostCall {
	const { calls, scope } = hostTemplate(template);
	const call = calls.at(index);

	if (call === undefined) {
		throw new Error(`No call at ${String(index)} in ${template}`);
	}

	return { call, callee: call.receiver, scope };
}
