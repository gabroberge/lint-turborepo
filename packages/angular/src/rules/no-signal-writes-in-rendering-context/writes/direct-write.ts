import type { AST } from "@angular/compiler";
import { PropertyRead, SafePropertyRead } from "@angular/compiler";

import { isSignalWrite } from "../../../signals";
import type { TemplateContext } from "../../../workspace";
import { compilerCli } from "../../../workspace";

/**
 * The signal write that a call made by the template is, written as
 * `counter.set(…)`, or `null` when `callee`, the member the call reads, is
 * not the `set` or the `update` of a writable signal.
 */
export function directWrite(context: TemplateContext, callee: PropertyRead | SafePropertyRead): string | null {
	const symbol = context.symbolOf(callee);
	const receiverType = context.typeOf(callee.receiver);
	if (symbol?.kind !== compilerCli().SymbolKind.Expression || receiverType === null) {
		return null;
	}

	const method = context.tsSymbolOf(symbol);
	if (method === null || !isSignalWrite(context.checker, method, receiverType)) {
		return null;
	}

	return `${receiverName(callee.receiver)}.${callee.name}(…)`;
}

function receiverName(receiver: AST): string {
	if (receiver instanceof PropertyRead || receiver instanceof SafePropertyRead) {
		return receiver.name;
	}

	return "…";
}
