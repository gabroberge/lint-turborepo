import type { AST } from "@angular/compiler";
import type ts from "typescript";

import { callReturnType } from "./call-return-type";
import { receiverType } from "./receiver-type";
import type { TemplateScope } from "./template-scope";

/** What calling `callee` returns, from its first call signature, or `null` when it is not callable. */
export function returnType(callee: AST, scope: TemplateScope): ts.Type | null {
	const type = receiverType(callee, scope);
	if (type === null) {
		return null;
	}

	return callReturnType(type);
}
